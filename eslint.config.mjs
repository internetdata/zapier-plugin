import { lib, typeChecked } from "@mslmio/eslint-config";

export default [
    { ignores: ["dist/**", "build/**", "node_modules/**"] },
    ...lib,
    typeChecked(import.meta.dirname),
    // The suite and the spec script are runnable entry points, which read their environment by design.
    {
        files: ["test/**", "scripts/**"],
        rules: {
            "mslmio/no-lib-process-env": "off",
            "mslmio/no-module-scope-init": "off",
        },
    },
];
