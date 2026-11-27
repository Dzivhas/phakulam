import globals from "globals";
import js from "@eslint/js";
export default [js.configs.recommended,{languageOptions:{ecmaVersion:2020,sourceType:"script",globals:{...globals.browser,module:"readonly",self:"readonly"}},rules:{"no-unused-vars":"error","no-undef":"error",eqeqeq:["error","smart"]}}];
