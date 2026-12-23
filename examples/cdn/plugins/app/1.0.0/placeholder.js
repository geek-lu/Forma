System.register(["react/jsx-runtime","react","@forma-example/ui"], function(__WEBPACK_DYNAMIC_EXPORT__, __system_context__) {
	var __WEBPACK_EXTERNAL_MODULE__929__ = {};
	var __WEBPACK_EXTERNAL_MODULE__726__ = {};
	var __WEBPACK_EXTERNAL_MODULE__708__ = {};

	return {
		setters: [
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__929__.jsx = module.jsx;
				__WEBPACK_EXTERNAL_MODULE__929__.jsxs = module.jsxs;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.CardContent = module.CardContent;
				__WEBPACK_EXTERNAL_MODULE__708__.SparklesIcon = module.SparklesIcon;
			}
		],
		execute: function() {
			__WEBPACK_DYNAMIC_EXPORT__(
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ 708
(module) {

module.exports = __WEBPACK_EXTERNAL_MODULE__708__;

/***/ },

/***/ 726
(module) {

module.exports = __WEBPACK_EXTERNAL_MODULE__726__;

/***/ },

/***/ 929
(module) {

module.exports = __WEBPACK_EXTERNAL_MODULE__929__;

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  apply: () => (/* binding */ apply),
  inject: () => (/* binding */ inject),
  name: () => (/* binding */ placeholder_name)
});

// EXTERNAL MODULE: external "react/jsx-runtime"
var jsx_runtime_ = __webpack_require__(929);
// EXTERNAL MODULE: external "react"
var external_react_ = __webpack_require__(726);
// EXTERNAL MODULE: external "@forma-example/ui"
var ui_ = __webpack_require__(708);
;// ./src/model.ts

const PAGE_HEADINGS = {
  "/dashboard": "\u6570\u636E\u6982\u89C8",
  "/after-sales": "\u552E\u540E\u7BA1\u7406",
  "/customers": "\u5BA2\u6237\u5217\u8868",
  "/customers/segments": "\u5BA2\u6237\u5206\u7FA4",
  "/products": "\u5546\u54C1\u5217\u8868",
  "/products/inventory": "\u5E93\u5B58\u7BA1\u7406",
  "/analytics": "\u7ECF\u8425\u5206\u6790",
  "/analytics/reports": "\u62A5\u8868\u4E2D\u5FC3",
  "/settings": "\u57FA\u7840\u8BBE\u7F6E",
  "/settings/permissions": "\u89D2\u8272\u6743\u9650"
};
function normalizePath(path) {
  const pathname = path.split("#")[0].split("?")[0];
  return pathname || "/";
}
function pageHeading(path) {
  const pathname = normalizePath(path);
  return PAGE_HEADINGS[pathname] ?? "\u6F14\u793A\u9875\u9762";
}

;// ./src/placeholder.tsx





function PagePlaceholder({ heading, pathname, router }) {
  const known = heading !== "\u6F14\u793A\u9875\u9762";
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("p", { className: "text-[11px] font-medium tracking-wide text-muted-foreground", children: [
      "\u8FD0\u8425\u53F0 / ",
      heading
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Card, { className: "gap-0 border-zinc-200 py-0 shadow-xs", children: /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.CardContent, { className: "flex flex-col items-start gap-4 p-5 sm:p-6", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.SparklesIcon, { className: "size-4.5" }) }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "grid gap-1.5", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("h2", { className: "text-base font-semibold tracking-tight text-foreground", children: known ? heading + "\u6A21\u5757\u5C1A\u672A\u63A5\u5165" : "\u9875\u9762\u4E0D\u5B58\u5728" }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "max-w-xl text-sm leading-6 text-muted-foreground", children: known ? "\u5F53\u524D\u5C55\u793A\u7684\u662F\u6F14\u793A\u5360\u4F4D\u5185\u5BB9\uFF0C\u4E1A\u52A1\u63D2\u4EF6\u63A5\u5165\u540E\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002" : "\u672A\u627E\u5230\u8DEF\u5F84 " + pathname + " \u5BF9\u5E94\u7684\u9875\u9762\uFF0C\u53EF\u4EE5\u4ECE\u8BA2\u5355\u5217\u8868\u6216\u9996\u9875\u7EE7\u7EED\u6D4F\u89C8\u3002" })
      ] }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Button, { size: "sm", onClick: () => router.push("/order"), children: "\u8FD4\u56DE\u8BA2\u5355" }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Button, { size: "sm", variant: "outline", onClick: () => router.push("/"), children: "\u8FD4\u56DE\u9996\u9875" })
      ] })
    ] }) })
  ] });
}
const placeholder_name = "placeholder";
const inject = ["slot", "router"];
function apply(ctx) {
  const { router } = ctx;
  function Placeholder() {
    const pathname = normalizePath((0,external_react_.useSyncExternalStore)(router.subscribe, router.getPath));
    return /* @__PURE__ */ (0,jsx_runtime_.jsx)(PagePlaceholder, { heading: pageHeading(pathname), pathname, router });
  }
  ctx.slot.register("page", Object.assign(Placeholder, { displayName: placeholder_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});