import { enableStyle, disableStyle } from "@api/Styles";
import definePlugin from "@utils/types";
import system32Style from "./style.css?managed";
import { startMotion, stopMotion } from "./motion";

export default definePlugin({
    name: "System32",
    description: "Cyberpunk anime interface styling with an ambient animated particle layer",
    authors: [{ name: "Rayyan", id: 0n }],
    tags: ["Appearance", "Customisation"],

    start() {
        enableStyle(system32Style);
        startMotion();
    },

    stop() {
        stopMotion();
        disableStyle(system32Style);
    }
});
