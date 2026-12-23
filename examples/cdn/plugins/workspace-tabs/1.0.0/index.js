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
				__WEBPACK_EXTERNAL_MODULE__726__.useEffect = module.useEffect;
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.XIcon = module.XIcon;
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




const src_name = "workspace-tabs";
const inject = ["slot", "router"];
const TAB_TITLES = {
  "/": "\u9996\u9875",
  "/dashboard": "\u6570\u636E\u6982\u89C8",
  "/order": "\u8BA2\u5355\u5217\u8868",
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
const UNKNOWN_TITLE = "\u9875\u9762";
const HOME_PATH = "/";
const ORDERS_PATH = "/order";
function normalizeTabPath(raw) {
  const [pathname = ""] = (raw ?? "").split(/[?#]/);
  if (!pathname) return HOME_PATH;
  let normalized = pathname.startsWith("/") ? pathname : "/" + pathname;
  if (normalized.length > 1 && normalized.endsWith("/")) {
    normalized = normalized.replace(/\/+$/, "") || HOME_PATH;
  }
  if (normalized === ORDERS_PATH || normalized.startsWith(ORDERS_PATH + "/")) {
    return ORDERS_PATH;
  }
  return normalized;
}
function titleFor(tabPath) {
  return TAB_TITLES[tabPath] ?? UNKNOWN_TITLE;
}
function createTab(tabPath) {
  return { path: tabPath, title: titleFor(tabPath) };
}
function useRoutePath(router) {
  const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => router.subscribe(listener), [router]);
  const getSnapshot = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => router.getPath(), [router]);
  return (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
}
function WorkspaceTabs({ router }) {
  const currentPath = useRoutePath(router);
  const tabPath = normalizeTabPath(currentPath);
  const [tabs, setTabs] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(() => [createTab(tabPath)]);
  (0,react__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    setTabs((previous) => previous.some((tab) => tab.path === tabPath) ? previous : [...previous, createTab(tabPath)]);
  }, [tabPath]);
  const selectTab = (target) => {
    router.push(target);
  };
  const closeTab = (target) => {
    const index = tabs.findIndex((tab) => tab.path === target);
    if (index === -1) return;
    const remaining = tabs.filter((tab) => tab.path !== target);
    if (remaining.length === 0) {
      setTabs([createTab(HOME_PATH)]);
      router.replace(HOME_PATH);
      return;
    }
    setTabs(remaining);
    if (target === tabPath) {
      const next = remaining[index] ?? remaining[index - 1];
      if (next) router.push(next.path);
    }
  };
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
    "div",
    {
      role: "tablist",
      "aria-label": "\u9875\u9762\u6807\u7B7E",
      className: "flex h-14 w-full min-w-0 flex-1 items-center gap-1 overflow-x-auto overscroll-x-contain px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      children: tabs.map((tab) => {
        const active = tab.path === tabPath;
        return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
          "div",
          {
            role: "presentation",
            className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
              "group relative flex h-9 shrink-0 items-center rounded-[2px] transition-colors",
              active ? "bg-muted text-foreground shadow-xs" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            ),
            children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": active,
                  title: tab.title,
                  onClick: () => selectTab(tab.path),
                  className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                    "flex h-full min-w-0 items-center rounded-l-[2px] pr-0.5 pl-3 text-[13px] leading-none whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    active ? "font-medium" : "font-normal"
                  ),
                  children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "max-w-36 truncate", children: tab.title })
                }
              ),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                "button",
                {
                  type: "button",
                  "aria-label": "\u5173\u95ED " + tab.title,
                  onClick: () => closeTab(tab.path),
                  className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                    "mr-1.5 flex size-4 shrink-0 items-center justify-center rounded-[2px] transition-[opacity,background-color,color] outline-none hover:bg-background/80 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50",
                    active ? "opacity-70 hover:opacity-100" : "opacity-0 group-hover:opacity-70 group-focus-within:opacity-70"
                  ),
                  children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.XIcon, { className: "size-3", "aria-hidden": "true" })
                }
              )
            ]
          },
          tab.path
        );
      })
    }
  );
}
function apply(ctx) {
  const { slot, router } = ctx;
  slot.register("topbar-tabs", Object.assign(
    () => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(WorkspaceTabs, { router }),
    { displayName: src_name }
  ));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});