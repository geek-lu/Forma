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
				__WEBPACK_EXTERNAL_MODULE__726__.useCallback = module.useCallback;
				__WEBPACK_EXTERNAL_MODULE__726__.useEffect = module.useEffect;
				__WEBPACK_EXTERNAL_MODULE__726__.useMemo = module.useMemo;
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__914__.Slot = module.Slot;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.CloseIcon = module.CloseIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.DownloadIcon = module.DownloadIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Input = module.Input;
				__WEBPACK_EXTERNAL_MODULE__708__.PackageIcon = module.PackageIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.SearchIcon = module.SearchIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Tabs = module.Tabs;
				__WEBPACK_EXTERNAL_MODULE__708__.TabsList = module.TabsList;
				__WEBPACK_EXTERNAL_MODULE__708__.TabsTrigger = module.TabsTrigger;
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
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   apply: () => (/* binding */ apply),
/* harmony export */   inject: () => (/* binding */ inject),
/* harmony export */   name: () => (/* binding */ src_name)
/* harmony export */ });
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(929);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(726);
/* harmony import */ var _forma_react__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(914);
/* harmony import */ var _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(708);





const emptyOrders = [];
const STATUS_OPTIONS = [
  { value: "all", label: "\u5168\u90E8" },
  { value: "\u5F85\u4ED8\u6B3E", label: "\u5F85\u4ED8\u6B3E" },
  { value: "\u5F85\u53D1\u8D27", label: "\u5F85\u53D1\u8D27" },
  { value: "\u5DF2\u652F\u4ED8", label: "\u5DF2\u652F\u4ED8" },
  { value: "\u5DF2\u53D1\u8D27", label: "\u5DF2\u53D1\u8D27" },
  { value: "\u5DF2\u5B8C\u6210", label: "\u5DF2\u5B8C\u6210" }
];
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
function statusTone(status) {
  const tones = {
    "\u5F85\u4ED8\u6B3E": "border-rose-200 bg-rose-50 text-rose-700",
    "\u5F85\u53D1\u8D27": "border-amber-200 bg-amber-50 text-amber-700",
    "\u5DF2\u652F\u4ED8": "border-sky-200 bg-sky-50 text-sky-700",
    "\u5DF2\u53D1\u8D27": "border-violet-200 bg-violet-50 text-violet-700",
    "\u5DF2\u5B8C\u6210": "border-emerald-200 bg-emerald-50 text-emerald-700"
  };
  return tones[status] ?? "border-slate-200 bg-slate-50 text-slate-600";
}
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
function Summary({ label, value, tone }) {
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Card, { className: "flex-row items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-zinc-300 hover:shadow-sm", children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-xs font-medium text-muted-foreground", children: label }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-1 text-xl leading-none font-semibold tracking-tight text-foreground tabular-nums", children: value })
    ] }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { "aria-hidden": true, className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.cn)("size-2 rounded-full", tone) })
  ] });
}
function EmptyState({ onReset }) {
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mx-auto grid max-w-xs justify-items-center gap-2.5", children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.SearchIcon, { className: "size-4" }) }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-sm font-semibold text-foreground", children: "\u6CA1\u6709\u5339\u914D\u7684\u8BA2\u5355" }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-xs leading-relaxed text-muted-foreground", children: "\u5C1D\u8BD5\u66F4\u6362\u5173\u952E\u8BCD\u6216\u72B6\u6001\u7B5B\u9009\u3002" }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Button, { variant: "outline", size: "sm", onClick: onReset, children: "\u6E05\u9664\u7B5B\u9009" })
  ] });
}
function useIsMobile() {
  const [mobile, setMobile] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  (0,react__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const onChange = () => setMobile(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return mobile;
}
function createOrderListPanel({ store }, orderDetail) {
  return function OrderListPanel() {
    const subscribeOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(
      (listener) => store.subscribe(listener),
      [store]
    );
    const getOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(
      () => store.get("orders") ?? emptyOrders,
      [store]
    );
    const orders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribeOrders, getOrders);
    const opened = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(orderDetail.subscribe, orderDetail.getCurrent);
    const isMobile = useIsMobile();
    const [query, setQuery] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("");
    const [status, setStatus] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("all");
    const filtered = (0,react__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
      const keyword = query.trim().toLowerCase();
      return orders.filter((order) => {
        if (status !== "all" && order.status !== status) return false;
        if (!keyword) return true;
        return `${order.orderNumber} ${order.customer}`.toLowerCase().includes(keyword);
      });
    }, [orders, query, status]);
    const resetFilters = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
      setQuery("");
      setStatus("all");
    }, []);
    const exportCsv = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
      const header = ["\u8BA2\u5355\u53F7", "\u5BA2\u6237", "\u91D1\u989D", "\u72B6\u6001", "\u4E0B\u5355\u65F6\u95F4"];
      const rows = filtered.map((order) => [
        order.orderNumber,
        order.customer,
        order.amount.toFixed(2),
        order.status,
        order.createdAt ?? ""
      ]);
      const escape = (value) => `"${value.replace(/"/g, '""')}"`;
      const csv = "\uFEFF" + [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "forma-orders.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }, [filtered]);
    const pending = orders.filter((order) => order.status === "\u5F85\u53D1\u8D27").length;
    const paid = orders.filter((order) => order.status === "\u5DF2\u652F\u4ED8").length;
    const completed = orders.filter((order) => order.status === "\u5DF2\u5B8C\u6210").length;
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-[11px] font-medium tracking-wide text-muted-foreground", children: "\u8FD0\u8425\u53F0 / \u8BA2\u5355\u5217\u8868" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Button, { size: "sm", onClick: exportCsv, children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DownloadIcon, {}),
          "\u5BFC\u51FA CSV"
        ] })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("section", { "aria-label": "\u8BA2\u5355\u5217\u8868", className: "grid gap-3.5", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(Summary, { label: "\u5168\u90E8\u8BA2\u5355", value: orders.length, tone: "bg-slate-400" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(Summary, { label: "\u5F85\u53D1\u8D27", value: pending, tone: "bg-amber-400" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(Summary, { label: "\u5DF2\u652F\u4ED8", value: paid, tone: "bg-sky-400" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(Summary, { label: "\u5DF2\u5B8C\u6210", value: completed, tone: "bg-emerald-400" })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Card, { className: "gap-0 overflow-hidden rounded-xl py-0 shadow-xs", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-col gap-3 border-b px-4 py-3 xl:flex-row xl:items-center xl:justify-between", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "grid min-w-0 gap-2", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("h2", { className: "text-sm font-semibold tracking-tight text-foreground", children: "\u5168\u90E8\u8BA2\u5355" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center", children: [
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "relative w-full lg:w-64", children: [
                  /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.SearchIcon, { className: "pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" }),
                  /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                    _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Input,
                    {
                      value: query,
                      onChange: (event) => setQuery(event.target.value),
                      placeholder: "\u641C\u7D22\u8BA2\u5355\u53F7\u6216\u5BA2\u6237",
                      "aria-label": "\u641C\u7D22\u8BA2\u5355",
                      className: "h-9 pr-9 pl-8"
                    }
                  ),
                  query && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                    _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Button,
                    {
                      type: "button",
                      variant: "ghost",
                      size: "icon-sm",
                      "aria-label": "\u6E05\u7A7A\u641C\u7D22",
                      onClick: () => setQuery(""),
                      className: "absolute top-1/2 right-1 size-7 -translate-y-1/2",
                      children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.CloseIcon, {})
                    }
                  )
                ] }),
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "min-w-0 max-w-full overflow-x-auto", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                  _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Tabs,
                  {
                    value: status,
                    onValueChange: (value) => setStatus(value),
                    children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.TabsList, { "aria-label": "\u6309\u8BA2\u5355\u72B6\u6001\u7B5B\u9009", children: STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                      _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.TabsTrigger,
                      {
                        value: option.value,
                        className: "px-2.5 text-xs",
                        children: option.label
                      },
                      option.value
                    )) })
                  }
                ) })
              ] })
            ] }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "shrink-0 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "font-semibold text-foreground", children: filtered.length }),
              " / ",
              orders.length,
              " \u7B14\u8BA2\u5355"
            ] })
          ] }),
          filtered.length === 0 ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "px-5 py-12 text-center", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(EmptyState, { onReset: resetFilters }) }) : isMobile ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("ul", { "aria-label": "\u8BA2\u5355\u5361\u7247\u5217\u8868", className: "grid gap-2 p-3", children: filtered.map((order) => {
            const current = opened === order.orderNumber;
            return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
              "li",
              {
                "aria-label": `\u8BA2\u5355 ${order.orderNumber}`,
                "aria-current": current ? "true" : void 0,
                className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.cn)(
                  "rounded-lg border bg-card p-3 transition-colors",
                  current ? "border-ring bg-muted/60" : "hover:bg-muted/40"
                ),
                children: [
                  /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex min-w-0 items-center gap-2", children: [
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.PackageIcon, { className: "size-4" }) }),
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-sm font-medium text-foreground", children: order.orderNumber }),
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("p", { className: "mt-0.5 truncate text-xs text-muted-foreground", children: [
                          order.customer,
                          " \xB7 ",
                          formatDate(order.createdAt)
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Badge, { variant: "outline", className: statusTone(order.status), children: order.status })
                  ] }),
                  /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "mt-3 flex items-center justify-between gap-3 border-t pt-3", children: [
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { children: [
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-xs text-muted-foreground", children: "\u8BA2\u5355\u91D1\u989D" }),
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-1 text-sm font-semibold text-foreground tabular-nums", children: formatCurrency(order.amount) })
                    ] }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_react__WEBPACK_IMPORTED_MODULE_2__.Slot, { name: "order-actions", orderNumber: order.orderNumber })
                  ] })
                ]
              },
              order.orderNumber
            );
          }) }) : /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "overflow-x-auto", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("table", { className: "w-full min-w-[700px] border-collapse text-left", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("thead", { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("tr", { className: "border-b bg-muted/50 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-4 py-2.5 font-medium", children: "\u8BA2\u5355\u53F7" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-2.5 font-medium", children: "\u5BA2\u6237" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-2.5 font-medium", children: "\u91D1\u989D" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-2.5 font-medium", children: "\u72B6\u6001" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-3 py-2.5 font-medium", children: "\u4E0B\u5355\u65F6\u95F4" }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("th", { className: "px-4 py-2.5 text-right font-medium", children: "\u64CD\u4F5C" })
            ] }) }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("tbody", { className: "divide-y divide-border", children: filtered.map((order) => {
              const current = opened === order.orderNumber;
              return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
                "tr",
                {
                  "aria-label": `\u8BA2\u5355 ${order.orderNumber}`,
                  "aria-current": current ? "true" : void 0,
                  className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.cn)(
                    "transition-colors",
                    current ? "bg-muted/70" : "hover:bg-muted/40"
                  ),
                  children: [
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-4 py-2.5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center gap-2.5", children: [
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.PackageIcon, { className: "size-4" }) }),
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-sm font-medium text-foreground", children: order.orderNumber }),
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-0.5 text-xs text-muted-foreground", children: order.payment ?? "\u5728\u7EBF\u652F\u4ED8" })
                      ] })
                    ] }) }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-2.5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.cn)("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", avatarTone(order.customer)), children: order.customer.slice(0, 1) }),
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-sm font-medium text-foreground", children: order.customer }),
                        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-0.5 max-w-[160px] truncate text-xs text-muted-foreground", children: order.email ?? "\u2014" })
                      ] })
                    ] }) }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-3 text-sm font-semibold text-foreground tabular-nums", children: formatCurrency(order.amount) }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-2.5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Badge, { variant: "outline", className: statusTone(order.status), children: order.status }) }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-3 py-3 text-xs text-muted-foreground", children: formatDate(order.createdAt) }),
                    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "inline-flex justify-end", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_react__WEBPACK_IMPORTED_MODULE_2__.Slot, { name: "order-actions", orderNumber: order.orderNumber }) }) })
                  ]
                },
                order.orderNumber
              );
            }) })
          ] }) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { children: [
              "\u663E\u793A ",
              filtered.length,
              " \u7B14\u8BA2\u5355"
            ] }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { children: "\u6F14\u793A\u8BA2\u5355 \xB7 \u70B9\u51FB\u201C\u8BE6\u60C5\u201D\u67E5\u770B\u8BA2\u5355" })
          ] })
        ] })
      ] })
    ] });
  };
}
const src_name = "order-list";
const inject = ["store", "orderDetail", "slot"];
function apply(ctx) {
  const Panel = createOrderListPanel(ctx, ctx.business.orderDetail);
  ctx.slot.register("page", Object.assign(Panel, { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});