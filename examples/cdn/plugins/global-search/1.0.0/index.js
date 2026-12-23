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
				__WEBPACK_EXTERNAL_MODULE__726__.useEffect = module.useEffect;
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.ArrowRightIcon = module.ArrowRightIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.BarChart3Icon = module.BarChart3Icon;
				__WEBPACK_EXTERNAL_MODULE__708__.BoxesIcon = module.BoxesIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Dialog = module.Dialog;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogContent = module.DialogContent;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogDescription = module.DialogDescription;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogTitle = module.DialogTitle;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogTrigger = module.DialogTrigger;
				__WEBPACK_EXTERNAL_MODULE__708__.HomeIcon = module.HomeIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.OrdersIcon = module.OrdersIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.SearchIcon = module.SearchIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.SettingsIcon = module.SettingsIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.UsersIcon = module.UsersIcon;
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




const PAGES = [
  { title: "\u9996\u9875", path: "/", keywords: "home \u5DE5\u4F5C\u53F0 \u6982\u89C8", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.HomeIcon, { className: "size-3.5" }) },
  { title: "\u6570\u636E\u6982\u89C8", path: "/dashboard", keywords: "dashboard \u5DE5\u4F5C\u53F0 \u6570\u636E", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BarChart3Icon, { className: "size-3.5" }) },
  { title: "\u8BA2\u5355\u5217\u8868", path: "/order", keywords: "orders \u8BA2\u5355\u7BA1\u7406 \u8BA2\u5355", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.OrdersIcon, { className: "size-3.5" }) },
  { title: "\u5BA2\u6237\u5217\u8868", path: "/customers", keywords: "customers \u5BA2\u6237 \u5BA2\u6237\u8FD0\u8425", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.UsersIcon, { className: "size-3.5" }) },
  { title: "\u5546\u54C1\u5217\u8868", path: "/products", keywords: "products \u5546\u54C1 \u5546\u54C1\u7BA1\u7406", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BoxesIcon, { className: "size-3.5" }) },
  { title: "\u7ECF\u8425\u5206\u6790", path: "/analytics", keywords: "analytics \u6570\u636E \u5206\u6790", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BarChart3Icon, { className: "size-3.5" }) },
  { title: "\u57FA\u7840\u8BBE\u7F6E", path: "/settings", keywords: "settings \u8BBE\u7F6E \u7CFB\u7EDF", icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SettingsIcon, { className: "size-3.5" }) }
];
const ORDERS_KEY = "orders";
const EMPTY_ORDERS = [];
function formatAmount(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2
  }).format(value);
}
const src_name = "global-search";
const inject = ["slot", "router", "store", "orderDetail"];
function ResultRow({ item, active, onActivate, onHover }) {
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
    "button",
    {
      type: "button",
      onMouseEnter: onHover,
      onFocus: onHover,
      onClick: onActivate,
      "data-active": active ? "true" : void 0,
      className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
        "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors outline-none",
        active ? "bg-accent text-accent-foreground" : "hover:bg-muted/60"
      ),
      children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground", children: item.icon }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "block truncate text-sm font-medium text-foreground", children: item.title }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "mt-0.5 block truncate text-xs text-muted-foreground", children: item.subtitle })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ArrowRightIcon, { className: "size-3.5 shrink-0 text-muted-foreground/60" })
      ]
    }
  );
}
function createGlobalSearch(ctx) {
  const { router, store } = ctx;
  const orderDetail = ctx.business.orderDetail;
  return function GlobalSearch() {
    const [open, setOpen] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
    const [query, setQuery] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("");
    const [activeIndex, setActiveIndex] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(0);
    const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => store.subscribe(listener), [store]);
    const getOrders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(
      () => store.get(ORDERS_KEY) ?? EMPTY_ORDERS,
      [store]
    );
    const orders = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getOrders, getOrders);
    (0,react__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
      const onKeyDown = (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          setOpen((current) => !current);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
    (0,react__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
      if (!open) {
        setQuery("");
        setActiveIndex(0);
      }
    }, [open]);
    const keyword = query.trim().toLowerCase();
    const pageResults = PAGES.filter((page) => !keyword || (page.title + " " + page.path + " " + page.keywords).toLowerCase().includes(keyword));
    const orderResults = keyword ? orders.filter((order) => (order.orderNumber + " " + order.customer + " " + order.status).toLowerCase().includes(keyword)).slice(0, 6) : orders.slice(0, 4);
    const pageItems = pageResults.map((page) => ({
      id: "page:" + page.path,
      title: page.title,
      subtitle: page.path,
      icon: page.icon,
      run: () => {
        setOpen(false);
        router.push(page.path);
      }
    }));
    const orderItems = orderResults.map((order) => ({
      id: "order:" + order.orderNumber,
      title: order.orderNumber + " \xB7 " + order.customer,
      subtitle: order.status + " \xB7 " + formatAmount(order.amount),
      icon: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.OrdersIcon, { className: "size-3.5" }),
      run: () => {
        setOpen(false);
        orderDetail.open(order.orderNumber);
      }
    }));
    const results = [...pageItems, ...orderItems];
    const active = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);
    const onInputKeyDown = (event) => {
      if (results.length === 0) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((current) => (current + 1) % results.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((current) => (current - 1 + results.length) % results.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        results[Math.max(0, active)]?.run();
      }
    };
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Dialog, { open, onOpenChange: setOpen, children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogTrigger, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          type: "button",
          variant: "outline",
          size: "sm",
          "aria-label": "\u5168\u5C40\u641C\u7D22",
          className: "h-8 gap-1.5 border-border/80 bg-muted/30 px-2.5 text-xs font-normal text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground",
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SearchIcon, { className: "size-3.5" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "hidden lg:inline", children: "\u641C\u7D22" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("kbd", { className: "hidden rounded border border-border bg-background px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground lg:inline", children: "\u2318K" })
          ]
        }
      ) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogContent, { showCloseButton: false, className: "gap-0 overflow-hidden p-0 sm:max-w-xl", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogTitle, { className: "sr-only", children: "\u5168\u5C40\u641C\u7D22" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogDescription, { className: "sr-only", children: "\u641C\u7D22\u9875\u9762\u6216\u8BA2\u5355\u5E76\u5FEB\u901F\u8DF3\u8F6C\u3002" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center gap-2.5 border-b border-border px-4", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SearchIcon, { className: "size-4 shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            "input",
            {
              autoFocus: true,
              value: query,
              onChange: (event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              },
              onKeyDown: onInputKeyDown,
              "aria-label": "\u641C\u7D22\u9875\u9762\u6216\u8BA2\u5355",
              placeholder: "\u641C\u7D22\u9875\u9762\u6216\u8BA2\u5355\u2026",
              className: "h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            }
          ),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("kbd", { className: "hidden rounded border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline", children: "ESC" })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "max-h-[360px] overflow-y-auto p-2", "aria-label": "\u641C\u7D22\u7ED3\u679C", children: results.length === 0 ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "px-3 py-10 text-center text-sm text-muted-foreground", children: "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u9875\u9762\u6216\u8BA2\u5355" }) : /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.Fragment, { children: [
          pageItems.length > 0 && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "px-2 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground", children: "\u9875\u9762" }),
          pageItems.map((item, index) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            ResultRow,
            {
              item,
              active: active === index,
              onActivate: item.run,
              onHover: () => setActiveIndex(index)
            },
            item.id
          )),
          orderItems.length > 0 && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "px-2 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground", children: keyword ? "\u8BA2\u5355" : "\u6700\u8FD1\u8BA2\u5355" }),
          orderItems.map((item, index) => {
            const globalIndex = pageItems.length + index;
            return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
              ResultRow,
              {
                item,
                active: active === globalIndex,
                onActivate: item.run,
                onHover: () => setActiveIndex(globalIndex)
              },
              item.id
            );
          })
        ] }) }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { children: "\u2191\u2193 \u9009\u62E9 \xB7 Enter \u6253\u5F00" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "hidden sm:inline", children: "Esc \u5173\u95ED" })
        ] })
      ] })
    ] });
  };
}
function apply(ctx) {
  ctx.slot.register("topbar-actions", Object.assign(createGlobalSearch(ctx), { displayName: src_name }), { order: 10 });
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});