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
				__WEBPACK_EXTERNAL_MODULE__726__.useMemo = module.useMemo;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.ArrowRightIcon = module.ArrowRightIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.ArrowUpRightIcon = module.ArrowUpRightIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.cn = module.cn;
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
const AVATAR_TONES = [
  "bg-blue-50 text-blue-700",
  "bg-emerald-50 text-emerald-700",
  "bg-amber-50 text-amber-700",
  "bg-violet-50 text-violet-700",
  "bg-rose-50 text-rose-700",
  "bg-sky-50 text-sky-700"
];
function avatarTone(name2) {
  let hash = 0;
  for (let index = 0; index < name2.length; index++) hash = hash * 31 + name2.charCodeAt(index) | 0;
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}
const statusTones = {
  "\u5F85\u4ED8\u6B3E": "border-rose-200 bg-rose-50 text-rose-700",
  "\u5F85\u53D1\u8D27": "border-amber-200 bg-amber-50 text-amber-700",
  "\u5DF2\u652F\u4ED8": "border-sky-200 bg-sky-50 text-sky-700",
  "\u5DF2\u53D1\u8D27": "border-violet-200 bg-violet-50 text-violet-700",
  "\u5DF2\u5B8C\u6210": "border-emerald-200 bg-emerald-50 text-emerald-700"
};
function statusTone(status) {
  return statusTones[status] ?? "border-zinc-200 bg-zinc-50 text-zinc-600";
}
function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2
  }).format(value);
}
function formatDate(value) {
  if (!value) return "\u2014";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}
function createRecentOrders(ctx) {
  const { router, store } = ctx;
  const orderDetail = ctx.business.orderDetail;
  return function RecentOrders() {
    const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => store.subscribe(listener), [store]);
    const getOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => store.get(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
    const orders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getOrders, getOrders);
    const recent = (0,react__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => orders.slice(0, 5), [orders]);
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Card, { className: "gap-0 overflow-hidden rounded-xl border-zinc-200 py-0 shadow-xs", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-5", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-xs font-medium text-zinc-500", children: "\u8BA2\u5355\u52A8\u6001" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("h2", { className: "mt-1 text-base font-semibold tracking-tight text-zinc-950", children: "\u6700\u8FD1\u8BA2\u5355" })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button, { variant: "outline", size: "sm", onClick: () => router.push("/order"), children: [
          "\u5168\u90E8\u8BA2\u5355",
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ArrowRightIcon, {})
        ] })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "overflow-x-auto", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("table", { className: "w-full border-collapse text-left", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("thead", { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("tr", { className: "border-b border-zinc-200 bg-zinc-50/70 text-xs text-zinc-500", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-4 py-3 font-medium sm:px-5", children: "\u8BA2\u5355\u53F7" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-3 font-medium", children: "\u5BA2\u6237" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-3 font-medium", children: "\u91D1\u989D" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "hidden px-3 py-3 font-medium sm:table-cell", children: "\u72B6\u6001" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "hidden px-3 py-3 font-medium md:table-cell", children: "\u4E0B\u5355\u65F6\u95F4" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "hidden px-4 py-3 text-right font-medium sm:table-cell sm:px-5", children: "\u64CD\u4F5C" })
        ] }) }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("tbody", { className: "divide-y divide-zinc-100", children: recent.length === 0 ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("tr", { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { colSpan: 6, className: "px-4 py-10 text-center text-sm text-zinc-500", children: "\u6682\u65E0\u8BA2\u5355\u6570\u636E\uFF0C\u8BA2\u5355\u5217\u8868\u63D2\u4EF6\u52A0\u8F7D\u540E\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002" }) }) : recent.map((order) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("tr", { className: "transition-colors hover:bg-zinc-50/80", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-4 py-3 sm:px-5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
            "button",
            {
              type: "button",
              onClick: () => orderDetail.open(order.orderNumber),
              className: "rounded-sm text-sm font-medium text-zinc-900 underline-offset-4 transition-colors hover:text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500",
              children: [
                order.orderNumber,
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ArrowUpRightIcon, { className: "ml-1 inline size-3 text-zinc-400 sm:hidden" })
              ]
            }
          ) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-3", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", avatarTone(order.customer)), children: order.customer.slice(0, 1) }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "text-sm font-medium text-zinc-800", children: order.customer })
          ] }) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-3 text-sm font-medium text-zinc-900 tabular-nums", children: formatCurrency(order.amount) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "hidden px-3 py-3 sm:table-cell", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Badge, { variant: "outline", className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)("rounded-full px-2", statusTone(order.status)), children: order.status }) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "hidden px-3 py-3 text-xs text-zinc-500 md:table-cell", children: formatDate(order.createdAt) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "hidden px-4 py-3 text-right sm:table-cell sm:px-5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
            {
              type: "button",
              variant: "ghost",
              size: "icon-sm",
              className: "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
              "aria-label": "\u67E5\u770B\u8BA2\u5355 " + order.orderNumber,
              onClick: () => orderDetail.open(order.orderNumber),
              children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ArrowRightIcon, {})
            }
          ) })
        ] }, order.orderNumber)) })
      ] }) })
    ] });
  };
}
const src_name = "home-recent-orders";
const inject = ["slot", "router", "store", "orderDetail"];
function apply(ctx) {
  ctx.slot.register("home-recent-orders", Object.assign(createRecentOrders(ctx), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});