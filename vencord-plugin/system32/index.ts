import { enableStyle, disableStyle } from "@api/Styles";
import definePlugin from "@utils/types";
import system32Style from "./style.css?managed";
import dashboardStyle from "./dashboard.css?managed";
import { startMotion, stopMotion } from "./motion";
import { startDashboard, stopDashboard } from "./dashboard";

export default definePlugin({
    name: "System32",
    description: "REZE anime launch dashboard, Discord quick-return shortcut, and animated interface",
    authors: [{ name: "Rayyan", id: 0n }],
    tags: ["Appearance", "Customisation"],

    start() {
        enableStyle(system32Style);
        enableStyle(dashboardStyle);
        startMotion();
        startDashboard();
    },

    stop() {
        stopDashboard();
        stopMotion();
        disableStyle(dashboardStyle);
        disableStyle(system32Style);
    }
});
