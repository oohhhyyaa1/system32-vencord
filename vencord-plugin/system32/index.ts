import { enableStyle, disableStyle } from "@api/Styles";
import definePlugin from "@utils/types";
import system32Style from "./style.css?managed";
import dashboardStyle from "./dashboard.css?managed";
import layoutStyle from "./layout.css?managed";
import artStyle from "./art.css?managed";
import fontStyle from "./fonts.css?managed";
import featureStyle from "./features.css?managed";
import { stopMotion } from "./motion";
import { startDashboard, stopDashboard } from "./dashboard";

export default definePlugin({
    name: "System32",
    description: "REZE anime launch dashboard, Discord quick-return shortcut, and animated interface",
    authors: [{ name: "Rayyan", id: 0n }],
    tags: ["Appearance", "Customisation"],

    start() {
        enableStyle(system32Style);
        enableStyle(dashboardStyle);
        enableStyle(layoutStyle);
        enableStyle(artStyle);
        enableStyle(fontStyle);
        enableStyle(featureStyle);
        startDashboard();
    },

    stop() {
        stopDashboard();
        stopMotion();
        disableStyle(featureStyle);
        disableStyle(fontStyle);
        disableStyle(artStyle);
        disableStyle(layoutStyle);
        disableStyle(dashboardStyle);
        disableStyle(system32Style);
    }
});
