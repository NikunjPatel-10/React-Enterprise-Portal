export const COLORS = {
    PRIMARY: "#7859ED",
    SECONDARY: "#9c27b0",
    SUCCESS: "#28a745",
    ERROR: "#dc3545",
    WARNING: "#ff9800",
    INFO: "#007bff",
    LIGHT: "#f5f5f5",
    DARK: "#212121",
    WHITE: "#ffffff",
    BLACK: "#000000",
    GREY: "#666",
    CANCEL_BUTTON_COLOR: "#7E22CE",
    offWhite: "var(--offWhite)",      // background
    white: "var(--white)",            // border + avatar fallback
    pureWhite: "#FFFFFF",             // explicit white
    gray600: "#6b7280",               // close button, text
    gray700: "#555555",               // contact text
    gray800: "#333333",               // title text
    purple: "#6c5ce7",                // button, link
    greenBg: "rgba(236, 255, 241, 1)" ,// ellipse background
    APPROVE_COLOR:'#3AA76D',
    REJECT_COLOR:'#EF4444',
    LOOKING_FOR_MORE_COLOR:'#3881AF',
    CANCEL_COLOR:'#EF4444',
    APPROVED_BG:'#D6F5E3',
    APPROVED_TEXT:'#2D643D',
    DRAFT_BG:'#FCEEC1',
    DRAFT_TEXT:'#64572D',
    LOOKING_FOR_MORE_BG:'#D8EFFF',
    LOOKING_FOR_MORE_TEXT:'#3881AF',
    REJECT_BG:'#F9D7D7',
    REJECT_TEXT:'#8C3636',
} as const;

export type ColorKeys = keyof typeof COLORS;