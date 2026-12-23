System.register(["react/jsx-runtime","react","@forma/react","@forma-example/ui"], function(__WEBPACK_DYNAMIC_EXPORT__, __system_context__) {
	var __WEBPACK_EXTERNAL_MODULE__929__ = {};
	var __WEBPACK_EXTERNAL_MODULE__726__ = {};
	var __WEBPACK_EXTERNAL_MODULE__914__ = {};
	var __WEBPACK_EXTERNAL_MODULE__708__ = {};

	return {
		setters: [
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__929__.jsx = module.jsx;
				__WEBPACK_EXTERNAL_MODULE__929__.jsxs = module.jsxs;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__726__.useMemo = module.useMemo;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__914__.Slot = module.Slot;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.ArrowRightIcon = module.ArrowRightIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.CalendarIcon = module.CalendarIcon;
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

/***/ 914
(module) {

module.exports = __WEBPACK_EXTERNAL_MODULE__914__;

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
  name: () => (/* binding */ src_name)
});

// EXTERNAL MODULE: external "react/jsx-runtime"
var jsx_runtime_ = __webpack_require__(929);
// EXTERNAL MODULE: external "react"
var external_react_ = __webpack_require__(726);
// EXTERNAL MODULE: external "@forma/react"
var react_ = __webpack_require__(914);
// EXTERNAL MODULE: external "@forma-example/ui"
var ui_ = __webpack_require__(708);
;// ./src/HomePage.tsx





function HomePage({ onViewOrders }) {
  const today = (0,external_react_.useMemo)(() => new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(/* @__PURE__ */ new Date()), []);
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("span", { className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.CalendarIcon, { className: "size-3.5" }),
        today
      ] }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.Button, { size: "sm", onClick: onViewOrders, children: [
        "\u67E5\u770B\u8BA2\u5355",
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.ArrowRightIcon, {})
      ] })
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("section", { "aria-label": "\u5173\u952E\u6307\u6807", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "home-kpis" }) }) }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.75fr)]", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("section", { "aria-label": "\u6210\u4EA4\u8D8B\u52BF", className: "min-w-0", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "home-trend" }) }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("section", { "aria-label": "\u8BA2\u5355\u72B6\u6001\u5206\u5E03", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "home-status" }) })
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("section", { "aria-label": "\u6700\u8FD1\u8BA2\u5355", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "home-recent-orders" }) })
  ] });
}

;// ./src/index.tsx



const src_name = "home-page";
const inject = ["slot", "router"];
function apply(ctx) {
  const { router } = ctx;
  const onViewOrders = () => router.push("/order");
  ctx.slot.register("page", Object.assign(() => /* @__PURE__ */ (0,jsx_runtime_.jsx)(HomePage, { onViewOrders }), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});