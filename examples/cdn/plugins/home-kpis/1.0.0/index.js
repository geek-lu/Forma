System.register(["react/jsx-runtime","react","@forma-example/ui"], function(__WEBPACK_DYNAMIC_EXPORT__, __system_context__) {
	var __WEBPACK_EXTERNAL_MODULE__929__ = {};
	var __WEBPACK_EXTERNAL_MODULE__726__ = {};
	var __WEBPACK_EXTERNAL_MODULE__708__ = {};

	return {
		setters: [
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__929__.Fragment = module.Fragment;
				__WEBPACK_EXTERNAL_MODULE__929__.jsx = module.jsx;
				__WEBPACK_EXTERNAL_MODULE__929__.jsxs = module.jsxs;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__726__.useCallback = module.useCallback;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.CardContent = module.CardContent;
				__WEBPACK_EXTERNAL_MODULE__708__.OrdersIcon = module.OrdersIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.TrendUpIcon = module.TrendUpIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.TruckIcon = module.TruckIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.UsersIcon = module.UsersIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.WalletIcon = module.WalletIcon;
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
function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2
  }).format(value);
}
function MetricCard({ label, value, hint, delta, icon: Icon, iconClass }) {
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Card, { className: "min-w-0 gap-0 rounded-xl border-zinc-200 py-0 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-zinc-300 hover:shadow-sm", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CardContent, { className: "p-4", children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "min-w-0", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-xs font-medium text-zinc-500", children: label }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-2 text-2xl leading-none font-semibold tracking-tight text-zinc-950 tabular-nums", children: value })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-9 shrink-0 place-items-center rounded-lg " + iconClass, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(Icon, { className: "size-4" }) })
    ] }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500", children: [
      delta && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Badge, { variant: "outline", className: "gap-1 rounded-full border-emerald-200 bg-emerald-50 px-2 text-emerald-700", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.TrendUpIcon, {}),
        delta
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { children: hint })
    ] })
  ] }) });
}
function createKpiCards({ store }) {
  return function KpiCards() {
    const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => store.subscribe(listener), [store]);
    const getOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => store.get(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
    const orders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getOrders, getOrders);
    const count = (status) => orders.filter((order) => order.status === status).length;
    const revenue = orders.reduce((total, order) => total + order.amount, 0);
    const pending = count("\u5F85\u53D1\u8D27");
    const completed = count("\u5DF2\u5B8C\u6210");
    const completion = orders.length === 0 ? 0 : Math.round(completed / orders.length * 100);
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.Fragment, { children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        MetricCard,
        {
          label: "\u8BA2\u5355\u6210\u4EA4\u989D",
          value: formatCurrency(revenue),
          hint: "\u5168\u90E8\u8BA2\u5355\u5408\u8BA1",
          delta: "+12.8%",
          icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.WalletIcon,
          iconClass: "bg-blue-50 text-blue-600"
        }
      ),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        MetricCard,
        {
          label: "\u8BA2\u5355\u603B\u6570",
          value: String(orders.length).padStart(2, "0"),
          hint: "\u5B9E\u65F6\u8BA2\u5355\u5FEB\u7167",
          delta: "+2 \u7B14",
          icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.OrdersIcon,
          iconClass: "bg-sky-50 text-sky-600"
        }
      ),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        MetricCard,
        {
          label: "\u5F85\u53D1\u8D27",
          value: String(pending).padStart(2, "0"),
          hint: "\u9700\u8981\u5C3D\u5FEB\u5904\u7406",
          icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.TruckIcon,
          iconClass: "bg-amber-50 text-amber-600"
        }
      ),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        MetricCard,
        {
          label: "\u5C65\u7EA6\u5B8C\u6210\u7387",
          value: completion + "%",
          hint: "\u5DF2\u5B8C\u6210 " + completed + " \u7B14",
          delta: "+6.4%",
          icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.UsersIcon,
          iconClass: "bg-emerald-50 text-emerald-600"
        }
      )
    ] });
  };
}
const src_name = "home-kpis";
const inject = ["slot", "store"];
function apply(ctx) {
  ctx.slot.register("home-kpis", Object.assign(createKpiCards(ctx), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});