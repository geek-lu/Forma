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
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__914__.Slot = module.Slot;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.MenuIcon = module.MenuIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Separator = module.Separator;
				__WEBPACK_EXTERNAL_MODULE__708__.SparklesIcon = module.SparklesIcon;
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
;// ./src/App.tsx





function Brand() {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex min-w-0 items-center gap-2.5", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.SparklesIcon, { className: "size-4" }) }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "min-w-0", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "truncate text-sm leading-tight font-semibold tracking-tight text-sidebar-foreground", children: "Forma" }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "mt-0.5 text-[11px] leading-none text-muted-foreground", children: "\u8FD0\u8425\u53F0" })
    ] })
  ] });
}
function AdminApp({ children }) {
  const [mobileOpen, setMobileOpen] = (0,external_react_.useState)(false);
  const closeMobile = (0,external_react_.useCallback)(() => setMobileOpen(false), []);
  (0,external_react_.useEffect)(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeMobile();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, closeMobile]);
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex h-dvh w-full overflow-hidden bg-background text-foreground", children: [
    mobileOpen && /* @__PURE__ */ (0,jsx_runtime_.jsx)(
      "div",
      {
        "aria-hidden": "true",
        "data-sidebar-overlay": "",
        className: "fixed inset-0 z-40 bg-zinc-950/40 lg:hidden",
        onClick: closeMobile
      }
    ),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)(
      "aside",
      {
        "aria-label": "\u4FA7\u8FB9\u680F",
        className: (0,ui_.cn)(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-200 ease-out lg:sticky lg:inset-y-auto lg:top-0 lg:left-auto lg:z-auto lg:w-64 lg:translate-x-0 lg:shadow-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        ),
        children: [
          /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "flex h-14 shrink-0 items-center border-b border-sidebar-border px-5", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(Brand, {}) }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "shrink-0", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "sidebar-top" }) }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3 [scrollbar-gutter:stable]", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "sidebar-menu", onNavigate: closeMobile }) }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "shrink-0", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "sidebar-insights" }) }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "shrink-0 border-t border-sidebar-border bg-sidebar p-2.5", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "sidebar-footer", onNavigate: closeMobile }) })
        ]
      }
    ),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex h-full min-h-0 min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("header", { className: "z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4 lg:px-5", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(
          ui_.Button,
          {
            type: "button",
            variant: "ghost",
            size: "icon-sm",
            className: "shrink-0 lg:hidden",
            "aria-label": "\u6253\u5F00\u5BFC\u822A\u83DC\u5355",
            "aria-expanded": mobileOpen,
            onClick: () => setMobileOpen(true),
            children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.MenuIcon, {})
          }
        ),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "flex min-w-0 flex-1 items-center", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "topbar-tabs" }) }),
        /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex shrink-0 items-center gap-1 sm:gap-1.5", children: [
          /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "topbar-actions" }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Separator, { orientation: "vertical", className: "mx-0.5 hidden h-5 sm:block" }),
          /* @__PURE__ */ (0,jsx_runtime_.jsx)(react_.Slot, { name: "topbar-account" })
        ] })
      ] }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)(
        "main",
        {
          "aria-label": "\u4E3B\u5185\u5BB9",
          className: "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-muted/40 [scrollbar-gutter:stable]",
          children
        }
      )
    ] })
  ] });
}

;// ./src/index.tsx


const src_name = "app";
const inject = ["slot"];
function apply(ctx) {
  ctx.slot.register("root", Object.assign(AdminApp, { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});