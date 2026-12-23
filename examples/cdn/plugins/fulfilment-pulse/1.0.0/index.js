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
				__WEBPACK_EXTERNAL_MODULE__726__.useCallback = module.useCallback;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.PackageIcon = module.PackageIcon;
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
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   apply: () => (/* binding */ apply),
/* harmony export */   inject: () => (/* binding */ inject),
/* harmony export */   name: () => (/* binding */ src_name)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(929);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(726);
/* harmony import */ var _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(708);




const ORDERS_KEY = "orders";
const EMPTY_ORDERS = [];
const src_name = "fulfilment-pulse";
const inject = ["slot", "router", "store"];
function createFulfilmentPulse({ router, store }) {
  return function FulfilmentPulse() {
    const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => store.subscribe(listener), [store]);
    const getOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => store.get(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
    const orders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getOrders, getOrders);
    const count = (status) => orders.filter((order) => order.status === status).length;
    const total = orders.length;
    const completed = count("\u5DF2\u5B8C\u6210");
    const pending = count("\u5F85\u53D1\u8D27");
    const unpaid = count("\u5F85\u4ED8\u6B3E");
    const shipped = count("\u5DF2\u53D1\u8D27");
    const progress = total === 0 ? 0 : Math.round((completed + shipped) / total * 100);
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("section", { "aria-label": "\u5C65\u7EA6\u6458\u8981", className: "px-2.5 pb-2", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "rounded-lg border border-sidebar-border bg-background p-3 shadow-xs", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("h2", { className: "inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PackageIcon, { className: "size-3.5" }),
          "\u5C65\u7EA6\u8FDB\u5EA6"
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
          _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
          {
            type: "button",
            variant: "link",
            size: "sm",
            className: "h-auto gap-0 p-0 text-[11px] font-medium",
            onClick: () => router.push("/order"),
            children: "\u67E5\u770B\u8BA2\u5355"
          }
        )
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-2 flex items-baseline justify-between gap-2", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "text-xl leading-none font-semibold tracking-tight text-foreground tabular-nums", children: [
          progress,
          "%"
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "text-[11px] text-muted-foreground tabular-nums", children: [
          "\u5DF2\u5B8C\u6210 ",
          completed,
          "/",
          total
        ] })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "mt-2 h-1.5 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        "div",
        {
          className: "h-full rounded-full bg-primary transition-[width] duration-300",
          style: { width: progress + "%" }
        }
      ) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-2.5 flex items-center gap-3 text-[11px] text-muted-foreground", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "inline-flex items-center gap-1 whitespace-nowrap", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-amber-500" }),
          "\u5F85\u53D1\u8D27",
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("b", { className: "font-semibold text-foreground tabular-nums", children: pending })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "inline-flex items-center gap-1 whitespace-nowrap", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-rose-500" }),
          "\u5F85\u4ED8\u6B3E",
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("b", { className: "font-semibold text-foreground tabular-nums", children: unpaid })
        ] })
      ] })
    ] }) });
  };
}
function apply(ctx) {
  ctx.slot.register("sidebar-insights", Object.assign(createFulfilmentPulse(ctx), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});