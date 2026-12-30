const FONT_STACK =
  "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const SHARED_TOKEN = {
  fontFamily: FONT_STACK,
  fontSize: 14,
  colorText: "#0B0C10",
  colorTextSecondary: "#52525B",
  colorTextTertiary: "#6B6F7A",
  colorSuccess: "#059669",
  colorWarning: "#D97706",
  colorError: "#DC2626",
  colorInfo: "#2444F2",
  controlHeight: 40,
  controlHeightLG: 46,
  boxShadowSecondary:
    "0 12px 32px -12px rgba(11, 12, 16, 0.14), 0 2px 6px rgba(11, 12, 16, 0.04)",
};

/* Swiss Editorial Deep-Tech theme for Public Candidate Portal (Dovetail DNA) */
export const publicTheme = {
  token: {
    ...SHARED_TOKEN,
    colorPrimary: "#2444F2",
    colorPrimaryHover: "#2121DE",
    colorPrimaryActive: "#1616B4",
    colorLink: "#2444F2",
    colorLinkHover: "#1616B4",
    colorBgLayout: "#FFFFFF",
    colorBgContainer: "#FFFFFF",
    colorBgElevated: "#FFFFFF",
    colorBorder: "#D4D7DF",
    colorBorderSecondary: "#E5E7EB",
    borderRadius: 8,
    borderRadiusSM: 4,
    borderRadiusLG: 0,
  },
  components: {
    Button: {
      fontWeight: 500,
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      borderRadius: 999,
      borderRadiusLG: 999,
      borderRadiusSM: 999,
    },
    Input: {
      borderRadius: 8,
      borderRadiusLG: 8,
      activeShadow: "0 0 0 3px rgba(36, 68, 242, 0.14)",
    },
    Select: {
      borderRadius: 8,
      borderRadiusLG: 8,
      optionSelectedBg: "#E9ECFF",
    },
    Card: {
      paddingLG: 24,
      borderRadiusLG: 0,
    },
    Modal: {
      borderRadiusLG: 4,
      paddingContentHorizontalLG: 28,
    },
    Tag: {
      borderRadiusSM: 999,
    },
  },
};

/* Bento App-Shell theme for Admin Dashboard (INTCH HUB structure + Ink/Blue harmony) */
export const adminTheme = {
  token: {
    ...SHARED_TOKEN,
    colorPrimary: "#0B0C10",
    colorPrimaryHover: "#2B2D35",
    colorLink: "#2444F2",
    colorLinkHover: "#1616B4",
    colorBgLayout: "#F6F6F4",
    colorBgContainer: "#FFFFFF",
    colorBgElevated: "#FFFFFF",
    colorBorder: "#E4E4DF",
    colorBorderSecondary: "#EAEAE6",
    borderRadius: 10,
    borderRadiusSM: 8,
    borderRadiusLG: 16,
  },
  components: {
    Card: {
      paddingLG: 20,
      borderRadiusLG: 16,
      headerFontSize: 16,
      headerFontSizeSM: 14,
    },
    Button: {
      fontWeight: 500,
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      borderRadius: 10,
      borderRadiusLG: 10,
    },
    Input: {
      activeShadow: "0 0 0 3px rgba(36, 68, 242, 0.12)",
      borderRadius: 10,
    },
    Select: {
      borderRadius: 10,
      optionSelectedBg: "#E9ECFF",
    },
    Table: {
      headerBg: "#FAF9F6",
      headerColor: "#52525B",
      headerSplitColor: "transparent",
      rowHoverBg: "#FAF9F6",
      borderColor: "#EFEFEB",
      cellPaddingBlock: 14,
      cellPaddingInline: 16,
    },
    Modal: {
      borderRadiusLG: 16,
      paddingContentHorizontalLG: 24,
    },
    Tag: {
      borderRadiusSM: 6,
    },
    Switch: {
      colorPrimary: "#2444F2",
      colorPrimaryHover: "#2121DE",
    },
  },
};

export const EXPIRING_SOON_DAYS = 7;

export function getJobLifecycle(job) {
  if (!job) {
    return { key: "closed", label: "Đã đóng", tone: "danger" };
  }

  if (!job.status) {
    return { key: "closed", label: "Đã đóng", tone: "danger" };
  }

  if (job.expiryAt) {
    const expiryTime = new Date(job.expiryAt).getTime();
    const now = Date.now();
    if (!Number.isNaN(expiryTime)) {
      if (expiryTime <= now) {
        return { key: "expired", label: "Đã hết hạn", tone: "muted" };
      }
      const daysLeft = Math.ceil((expiryTime - now) / (1000 * 60 * 60 * 24));
      if (daysLeft <= EXPIRING_SOON_DAYS) {
        return {
          key: "expiring",
          label: `Sắp hết hạn (${daysLeft}d)`,
          shortLabel: "Sắp hết hạn",
          daysLeft,
          tone: "warn",
        };
      }
    }
  }

  return { key: "open", label: "Đang tuyển", tone: "open" };
}

export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
