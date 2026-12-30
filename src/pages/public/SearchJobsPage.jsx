import {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import {
  Button,
  Empty,
  Input,
  Pagination,
  Segmented,
  Select,
  Skeleton,
  Tag,
} from "antd";
import {
  AppstoreOutlined,
  BarsOutlined,
  ClearOutlined,
  EnvironmentOutlined,
  SearchOutlined,
  SortAscendingOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import {
  buildJobCityOptions,
  buildJobTagOptions,
  getJobs,
  isJobAcceptingApplications,
} from "@/services/jobService";
import { getCompany } from "@/services/companiesService";
import { IT_SECTORS, matchJobToSector } from "@/constants/jobOptions";
import HeroFoldBackdrop from "@/components/public/HeroFoldBackdrop";
import JobItem from "@/components/public/JobItem";

const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "expiring", label: "Sắp hết hạn" },
  { value: "company", label: "Công ty A-Z" },
];

function parsePageParam(raw) {
  const num = Number.parseInt(raw || "1", 10);
  return Number.isFinite(num) && num > 0 ? num : 1;
}

function SearchResult() {
  const [params, setParams] = useSearchParams();
  const [keywordInput, setKeywordInput] = useState(params.get("keyword") || "");
  const [cityFilter, setCityFilter] = useState(params.get("city") || "All");
  const [tagFilter, setTagFilter] = useState(params.get("tag") || "All");
  const [sectorFilter, setSectorFilter] = useState(
    params.get("sector") || "All",
  );
  const [sortBy, setSortBy] = useState(params.get("sort") || "newest");
  const [currentPage, setCurrentPage] = useState(() =>
    parsePageParam(params.get("page")),
  );
  const [pageSize, setPageSize] = useState(10);
  const [viewMode, setViewMode] = useState("row");

  const [allJobs, setAllJobs] = useState([]);
  const [companies, setCompanies] = useState({});
  const [loading, setLoading] = useState(true);
  const [indicator, setIndicator] = useState(null);

  const bannerRef = useRef(null);
  const resultsTopRef = useRef(null);
  const chipBarRef = useRef(null);
  const chipButtonRefs = useRef({});

  const deferredKeyword = useDeferredValue(keywordInput);

  const measureIndicator = useCallback(() => {
    const bar = chipBarRef.current;
    const activeEl = chipButtonRefs.current[sectorFilter];
    if (!bar || !activeEl) return;
    setIndicator({
      x: activeEl.offsetLeft,
      y: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
    });
  }, [sectorFilter]);

  useLayoutEffect(() => {
    measureIndicator();
    window.addEventListener("resize", measureIndicator, { passive: true });
    return () => window.removeEventListener("resize", measureIndicator);
  }, [measureIndicator, allJobs.length]);

  useEffect(() => {
    setKeywordInput(params.get("keyword") || "");
    setCityFilter(params.get("city") || "All");
    setTagFilter(params.get("tag") || "All");
    setSectorFilter(params.get("sector") || "All");
    setSortBy(params.get("sort") || "newest");
    setCurrentPage(parsePageParam(params.get("page")));
  }, [params]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [jobRes, companyRes] = await Promise.all([
          getJobs(),
          getCompany(),
        ]);

        const companyMap = Object.fromEntries(
          (Array.isArray(companyRes) ? companyRes : []).map((c) => [c.id, c]),
        );

        const activeJobs = (Array.isArray(jobRes) ? jobRes : [])
          .filter(isJobAcceptingApplications)
          .reverse();

        setAllJobs(activeJobs);
        setCompanies(companyMap);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const syncParams = (nextValues) => {
    const next = new URLSearchParams();
    const k = (nextValues.keyword ?? keywordInput).trim();
    const c = nextValues.city ?? cityFilter;
    const t = nextValues.tag ?? tagFilter;
    const s = nextValues.sector ?? sectorFilter;
    const sort = nextValues.sort ?? sortBy;
    const page = nextValues.page ?? 1;

    if (k) next.set("keyword", k);
    if (c && c !== "All") next.set("city", c);
    if (t && t !== "All") next.set("tag", t);
    if (s && s !== "All") next.set("sector", s);
    if (sort && sort !== "newest") next.set("sort", sort);
    if (page > 1) next.set("page", String(page));
    setParams(next, { replace: true });
  };

  const cityOptions = useMemo(
    () => [
      { label: "Tất cả thành phố", value: "All" },
      ...buildJobCityOptions(allJobs),
    ],
    [allJobs],
  );

  const tagOptions = useMemo(
    () => [
      { label: "Tất cả kỹ năng", value: "All" },
      ...buildJobTagOptions(allJobs),
    ],
    [allJobs],
  );

  const sectorCounts = useMemo(() => {
    return Object.fromEntries(
      IT_SECTORS.map((s) => [
        s.key,
        allJobs.filter((job) => matchJobToSector(job, s.key)).length,
      ]),
    );
  }, [allJobs]);

  const filteredJobs = useMemo(() => {
    const q = deferredKeyword.trim().toLocaleLowerCase();

    return allJobs.filter((item) => {
      const matchSector = matchJobToSector(item, sectorFilter);
      const matchCity =
        cityFilter === "All" ||
        (Array.isArray(item.city) && item.city.includes(cityFilter));
      const matchTag =
        tagFilter === "All" ||
        (Array.isArray(item.tags) && item.tags.includes(tagFilter));
      const companyName = companies[item.idCompany]?.companyName || "";
      const matchKeyword =
        !q ||
        item.name?.toLocaleLowerCase().includes(q) ||
        companyName.toLocaleLowerCase().includes(q) ||
        item.tags?.some((tag) => tag.toLocaleLowerCase().includes(q));

      return matchSector && matchCity && matchTag && matchKeyword;
    });
  }, [allJobs, companies, sectorFilter, cityFilter, tagFilter, deferredKeyword]);

  const sortedJobs = useMemo(() => {
    const list = [...filteredJobs];

    if (sortBy === "expiring") {
      return list.sort((a, b) => {
        const aExp = a.expiryAt
          ? new Date(a.expiryAt).getTime()
          : Number.POSITIVE_INFINITY;
        const bExp = b.expiryAt
          ? new Date(b.expiryAt).getTime()
          : Number.POSITIVE_INFINITY;
        return aExp - bExp;
      });
    }

    if (sortBy === "company") {
      return list.sort((a, b) => {
        const aName = companies[a.idCompany]?.companyName || "";
        const bName = companies[b.idCompany]?.companyName || "";
        return (
          aName.localeCompare(bName, "vi") ||
          new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );
      });
    }

    return list.sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime(),
    );
  }, [filteredJobs, sortBy, companies]);

  const totalPages = Math.max(1, Math.ceil(sortedJobs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedJobs = useMemo(
    () => sortedJobs.slice(startIndex, startIndex + pageSize),
    [sortedJobs, startIndex, pageSize],
  );

  const activeSectorObj = IT_SECTORS.find((s) => s.key === sectorFilter);

  const hasFilters =
    Boolean(keywordInput.trim()) ||
    cityFilter !== "All" ||
    tagFilter !== "All" ||
    sectorFilter !== "All" ||
    sortBy !== "newest";

  const clearFilters = () => {
    setKeywordInput("");
    setCityFilter("All");
    setTagFilter("All");
    setSectorFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
    setParams({}, { replace: true });
  };

  const handlePageChange = (page, nextSize) => {
    const resolvedPage = nextSize !== pageSize ? 1 : page;
    if (nextSize !== pageSize) setPageSize(nextSize);
    setCurrentPage(resolvedPage);
    syncParams({ page: resolvedPage });
    resultsTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div>
      {/* Editorial Electric Blue Header with 1-Click Sliding Sector Filter Chips */}
      <section className="ed-page-banner ed-page-banner--blue" ref={bannerRef}>
        <HeroFoldBackdrop containerRef={bannerRef} variant="banner" />

        <div className="editorial-container" style={{ position: "relative", zIndex: 1 }}>
          <div className="ed-eyebrow ed-eyebrow--light">
            <span className="ed-eyebrow__mark">+</span>
            <span>Danh sách tuyển dụng IT</span>
          </div>
          <h1 className="ed-page-banner__title">
            {activeSectorObj ? activeSectorObj.label : "Vị trí đang mở tuyển"}
          </h1>
          <p className="ed-page-banner__sub tabular-nums">
            {loading
              ? "Đang tải danh sách việc làm mới nhất..."
              : `Tìm thấy ${filteredJobs.length} cơ hội việc làm đang còn hạn tiếp nhận hồ sơ`}
          </p>

          <div
            ref={chipBarRef}
            className={`ed-chip-bar${indicator ? " ed-chip-bar--sliding" : ""}`}
            role="group"
            aria-label="Lọc theo lĩnh vực"
          >
            {indicator && (
              <span
                className="ed-chip-indicator"
                aria-hidden="true"
                style={{
                  width: indicator.width,
                  height: indicator.height,
                  transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
                }}
              />
            )}
            <button
              ref={(node) => {
                chipButtonRefs.current.All = node;
              }}
              type="button"
              className={`ed-chip${sectorFilter === "All" ? " is-active" : ""}`}
              onClick={() => {
                setSectorFilter("All");
                syncParams({ sector: "All" });
              }}
            >
              Tất cả ({allJobs.length})
            </button>
            {IT_SECTORS.map((sector) => (
              <button
                key={sector.key}
                ref={(node) => {
                  chipButtonRefs.current[sector.key] = node;
                }}
                type="button"
                className={`ed-chip tabular-nums${
                  sectorFilter === sector.key ? " is-active" : ""
                }`}
                onClick={() => {
                  setSectorFilter(sector.key);
                  syncParams({ sector: sector.key });
                }}
              >
                {sector.shortLabel} ({sectorCounts[sector.key] || 0})
              </button>
            ))}
          </div>
        </div>
      </section>

      <div
        ref={resultsTopRef}
        className="editorial-container"
        style={{ paddingTop: 28, paddingBottom: 64, scrollMarginTop: 72 }}
      >
        {/* Search & Filter Panel */}
        <div className="search-filter-panel">
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: "#6B6F7A" }} />}
            placeholder="Tìm theo vị trí, kỹ năng hoặc tên doanh nghiệp..."
            value={keywordInput}
            onChange={(e) => {
              const val = e.target.value;
              setKeywordInput(val);
              setCurrentPage(1);
              syncParams({ keyword: val, page: 1 });
            }}
          />

          <Select
            showSearch
            optionFilterProp="label"
            value={cityFilter}
            options={cityOptions}
            suffixIcon={<EnvironmentOutlined />}
            onChange={(val) => {
              setCityFilter(val);
              setCurrentPage(1);
              syncParams({ city: val, page: 1 });
            }}
            aria-label="Lọc theo thành phố"
          />

          <Select
            showSearch
            optionFilterProp="label"
            value={tagFilter}
            options={tagOptions}
            suffixIcon={<TagsOutlined />}
            onChange={(val) => {
              setTagFilter(val);
              setCurrentPage(1);
              syncParams({ tag: val, page: 1 });
            }}
            aria-label="Lọc theo kỹ năng"
          />

          <Select
            value={sortBy}
            options={SORT_OPTIONS}
            suffixIcon={<SortAscendingOutlined />}
            onChange={(val) => {
              setSortBy(val);
              setCurrentPage(1);
              syncParams({ sort: val, page: 1 });
            }}
            aria-label="Sắp xếp kết quả"
          />

          <Segmented
            value={viewMode}
            onChange={setViewMode}
            options={[
              {
                value: "row",
                icon: <BarsOutlined />,
                label: "Danh sách",
              },
              {
                value: "card",
                icon: <AppstoreOutlined />,
                label: "Lưới",
              },
            ]}
            aria-label="Chế độ hiển thị"
          />

          <Button
            icon={<ClearOutlined />}
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Xóa lọc
          </Button>
        </div>

        {/* Active Filter Tags */}
        {hasFilters && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 20,
            }}
          >
            {activeSectorObj && (
              <Tag
                closable
                color="blue"
                onClose={() => {
                  setSectorFilter("All");
                  syncParams({ sector: "All" });
                }}
              >
                Lĩnh vực: {activeSectorObj.label}
              </Tag>
            )}
            {keywordInput.trim() && (
              <Tag
                closable
                color="geekblue"
                onClose={() => {
                  setKeywordInput("");
                  syncParams({ keyword: "" });
                }}
              >
                Từ khóa: {keywordInput.trim()}
              </Tag>
            )}
            {cityFilter !== "All" && (
              <Tag
                closable
                color="cyan"
                onClose={() => {
                  setCityFilter("All");
                  syncParams({ city: "All" });
                }}
              >
                Thành phố: {cityFilter}
              </Tag>
            )}
            {tagFilter !== "All" && (
              <Tag
                closable
                color="purple"
                onClose={() => {
                  setTagFilter("All");
                  syncParams({ tag: "All" });
                }}
              >
                Kỹ năng: {tagFilter}
              </Tag>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="ed-box">
            <Skeleton active paragraph={{ rows: 7 }} />
          </div>
        ) : paginatedJobs.length > 0 ? (
          <>
            {viewMode === "row" ? (
              <div key={`row-${safePage}`} className="ed-job-list ed-route-enter">
                <div className="ed-job-list__head">
                  <span>Vị trí & Doanh nghiệp</span>
                  <span>Kỹ năng</span>
                  <span>Mức lương</span>
                  <span>Địa điểm</span>
                  <span>Ngày đăng</span>
                  <span className="sr-only">Thao tác</span>
                </div>
                {paginatedJobs.map((item) => (
                  <JobItem
                    key={item.id}
                    item={item}
                    company={companies[item.idCompany]}
                    variant="row"
                  />
                ))}
              </div>
            ) : (
              <div key={`card-${safePage}`} className="job-grid ed-route-enter">
                {paginatedJobs.map((item) => (
                  <JobItem
                    key={item.id}
                    item={item}
                    company={companies[item.idCompany]}
                    variant="card"
                  />
                ))}
              </div>
            )}

            <div className="ed-pagination-bar">
              <span
                className="tabular-nums"
                style={{ fontSize: 13, color: "#6B6F7A" }}
              >
                Hiển thị {startIndex + 1}–
                {Math.min(startIndex + pageSize, sortedJobs.length)} trong tổng{" "}
                {sortedJobs.length} việc làm
              </span>
              <Pagination
                current={safePage}
                pageSize={pageSize}
                total={sortedJobs.length}
                onChange={handlePageChange}
                showSizeChanger
                pageSizeOptions={["10", "20", "30"]}
              />
            </div>
          </>
        ) : (
          <div className="ed-box" style={{ padding: 56 }}>
            <Empty description="Không tìm thấy công việc phù hợp với bộ lọc hiện tại">
              {hasFilters && (
                <Button type="primary" onClick={clearFilters}>
                  Xem tất cả việc làm
                </Button>
              )}
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchResult;
