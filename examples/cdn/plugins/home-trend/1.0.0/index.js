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
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.CardContent = module.CardContent;
				__WEBPACK_EXTERNAL_MODULE__708__.Tabs = module.Tabs;
				__WEBPACK_EXTERNAL_MODULE__708__.TabsList = module.TabsList;
				__WEBPACK_EXTERNAL_MODULE__708__.TabsTrigger = module.TabsTrigger;
				__WEBPACK_EXTERNAL_MODULE__708__.TrendUpIcon = module.TrendUpIcon;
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




const RANGE_OPTIONS = [
  { value: "7d", label: "7 \u5929" },
  { value: "30d", label: "30 \u5929" },
  { value: "90d", label: "90 \u5929" }
];
const TRENDS = {
  "7d": {
    label: "\u8FD1 7 \u5929",
    total: 28460,
    delta: "+12.8%",
    points: [11.5, 17.2, 14.8, 23.6, 21.1, 29.4, 36.2],
    axis: ["\u5468\u4E00", "\u5468\u4E09", "\u5468\u4E94", "\u5468\u65E5"],
    comparison: "\u8F83\u524D 7 \u5929"
  },
  "30d": {
    label: "\u8FD1 30 \u5929",
    total: 96820,
    delta: "+8.4%",
    points: [18, 24, 21, 28, 25, 32, 29, 38, 35, 42, 39, 48],
    axis: ["11/23", "12/02", "12/12", "12/22"],
    comparison: "\u8F83\u524D 30 \u5929"
  },
  "90d": {
    label: "\u8FD1 90 \u5929",
    total: 284600,
    delta: "+18.6%",
    points: [22, 26, 24, 31, 28, 36, 33, 42, 38, 47, 44, 54, 49, 58, 63],
    axis: ["9 \u6708", "10 \u6708", "11 \u6708", "12 \u6708"],
    comparison: "\u8F83\u524D 90 \u5929"
  }
};
function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2
  }).format(value);
}
function RevenueChart({ trend }) {
  const width = 640;
  const height = 220;
  const top = 18;
  const bottom = 196;
  const left = 8;
  const right = width - 8;
  const max = Math.max(...trend.points);
  const min = Math.min(...trend.points);
  const span = Math.max(max - min, 1);
  const coords = trend.points.map((value, index) => ({
    x: left + index / (trend.points.length - 1) * (right - left),
    y: bottom - (value - min) / span * (bottom - top)
  }));
  const line = coords.map((point, index) => (index === 0 ? "M " : "L ") + point.x.toFixed(1) + " " + point.y.toFixed(1)).join(" ");
  const area = line + " L " + right + " " + bottom + " L " + left + " " + bottom + " Z";
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-5", children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "h-44 w-full overflow-hidden rounded-lg", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
      "svg",
      {
        viewBox: "0 0 " + width + " " + height,
        preserveAspectRatio: "none",
        className: "h-full w-full",
        role: "img",
        "aria-label": trend.label + "\u6210\u4EA4\u8D8B\u52BF",
        children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("defs", { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("linearGradient", { id: "home-revenue-fill", x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("stop", { offset: "0%", stopColor: "#2563eb", stopOpacity: "0.12" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("stop", { offset: "100%", stopColor: "#2563eb", stopOpacity: "0" })
          ] }) }),
          [0.25, 0.5, 0.75].map((lineY) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            "line",
            {
              x1: left,
              x2: right,
              y1: top + (bottom - top) * lineY,
              y2: top + (bottom - top) * lineY,
              stroke: "#e4e4e7",
              strokeDasharray: "4 8",
              vectorEffect: "non-scaling-stroke"
            },
            lineY
          )),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("path", { d: area, fill: "url(#home-revenue-fill)" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            "path",
            {
              d: line,
              fill: "none",
              stroke: "#2563eb",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              vectorEffect: "non-scaling-stroke"
            }
          )
        ]
      }
    ) }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "mt-2 flex items-center justify-between text-xs font-medium text-zinc-500", children: trend.axis.map((label) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { children: label }, label)) })
  ] });
}
function TrendCard() {
  const [range, setRange] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("7d");
  const trend = TRENDS[range];
  const handleRangeChange = (value) => {
    const next = RANGE_OPTIONS.find((option) => option.value === value)?.value;
    if (next) setRange(next);
  };
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Card, { className: "h-full min-w-0 gap-0 rounded-xl border-zinc-200 py-0 shadow-xs", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CardContent, { className: "p-4 sm:p-5", children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("p", { className: "text-sm font-medium text-zinc-500", children: [
          trend.label,
          "\u6210\u4EA4\u989D"
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-1.5 flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-2xl leading-none font-semibold tracking-tight text-zinc-950 tabular-nums", children: formatCurrency(trend.total) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Badge, { variant: "outline", className: "gap-1 rounded-full border-emerald-200 bg-emerald-50 px-2 text-emerald-700", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.TrendUpIcon, {}),
            trend.delta
          ] })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-1.5 text-xs text-zinc-500", children: trend.comparison })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Tabs, { value: range, onValueChange: handleRangeChange, className: "w-fit", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.TabsList, { "aria-label": "\u6210\u4EA4\u8D8B\u52BF\u65F6\u95F4\u8303\u56F4", className: "h-8", children: RANGE_OPTIONS.map((option) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.TabsTrigger, { value: option.value, className: "px-2.5 text-xs", children: option.label }, option.value)) }) })
    ] }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(RevenueChart, { trend })
  ] }) });
}
const src_name = "home-trend";
const inject = ["slot"];
function apply(ctx) {
  ctx.slot.register("home-trend", Object.assign(TrendCard, { displayName: "home-trend" }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});