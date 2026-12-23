System.register(["react/jsx-runtime","react","@forma/react","@forma-example/ui"], function(__WEBPACK_DYNAMIC_EXPORT__, __system_context__) {
	var __WEBPACK_EXTERNAL_MODULE__929__ = {};
	var __WEBPACK_EXTERNAL_MODULE__726__ = {};
	var __WEBPACK_EXTERNAL_MODULE__914__ = {};
	var __WEBPACK_EXTERNAL_MODULE__708__ = {};

	return {
		setters: [
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__929__.Fragment = module.Fragment;
				__WEBPACK_EXTERNAL_MODULE__929__.jsx = module.jsx;
				__WEBPACK_EXTERNAL_MODULE__929__.jsxs = module.jsxs;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__914__.Slot = module.Slot;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Avatar = module.Avatar;
				__WEBPACK_EXTERNAL_MODULE__708__.AvatarFallback = module.AvatarFallback;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.ChevronDownIcon = module.ChevronDownIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Dialog = module.Dialog;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogContent = module.DialogContent;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogDescription = module.DialogDescription;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogFooter = module.DialogFooter;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogHeader = module.DialogHeader;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogTitle = module.DialogTitle;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenu = module.DropdownMenu;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuContent = module.DropdownMenuContent;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuItem = module.DropdownMenuItem;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuSeparator = module.DropdownMenuSeparator;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuTrigger = module.DropdownMenuTrigger;
				__WEBPACK_EXTERNAL_MODULE__708__.LogOutIcon = module.LogOutIcon;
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





const src_name = "account-menu";
const inject = ["slot", "router"];
function AccountMenu({ router }) {
  const [logoutOpen, setLogoutOpen] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const goSettings = () => router.push("/settings");
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.Fragment, { children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenu, { children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Button,
        {
          variant: "ghost",
          size: "icon-sm",
          className: "rounded-full p-0 sm:w-auto sm:gap-1.5 sm:px-2.5",
          "aria-label": "\u6253\u5F00\u8D26\u53F7\u83DC\u5355",
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Avatar, { className: "size-6", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.AvatarFallback, { className: "bg-slate-900 text-[11px] font-medium text-white", children: "\u8FD0" }) }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "hidden text-sm font-medium text-slate-700 sm:inline", children: "\u8FD0\u8425\u7BA1\u7406\u5458" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.ChevronDownIcon, { className: "hidden size-3.5 text-slate-500 sm:block" })
          ]
        }
      ) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuContent, { align: "end", className: "w-60 max-w-[calc(100vw-2rem)]", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center gap-2.5 px-2 py-2", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Avatar, { className: "size-9", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.AvatarFallback, { className: "bg-slate-100 text-xs font-medium text-slate-700", children: "\u8FD0" }) }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "min-w-0", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "truncate text-sm font-medium", children: "\u8FD0\u8425\u7BA1\u7406\u5458" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "truncate text-xs text-muted-foreground", children: "ops@forma.local" })
          ] })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuSeparator, {}),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuItem, { onSelect: goSettings, children: "\u4E2A\u4EBA\u8D44\u6599" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuItem, { onSelect: goSettings, children: "\u8D26\u53F7\u8BBE\u7F6E" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuItem, { onSelect: goSettings, children: "\u504F\u597D\u8BBE\u7F6E" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuSeparator, {}),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_react__WEBPACK_IMPORTED_MODULE_2__.Slot, { name: "account-menu-items" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DropdownMenuItem, { variant: "destructive", onSelect: () => setLogoutOpen(true), children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.LogOutIcon, {}),
          "\u9000\u51FA\u767B\u5F55"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Dialog, { open: logoutOpen, onOpenChange: setLogoutOpen, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DialogContent, { className: "sm:max-w-sm", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DialogHeader, { children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DialogTitle, { children: "\u9000\u51FA\u767B\u5F55" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DialogDescription, { children: "\u5F53\u524D\u4E3A\u672C\u5730\u6F14\u793A\u73AF\u5883\uFF0C\u9000\u51FA\u767B\u5F55\u4E0D\u4F1A\u6E05\u9664\u771F\u5B9E\u4F1A\u8BDD\u3002" })
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.DialogFooter, { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_3__.Button, { onClick: () => setLogoutOpen(false), children: "\u77E5\u9053\u4E86" }) })
    ] }) })
  ] });
}
function apply(ctx) {
  const router = ctx.router;
  ctx.slot.register("topbar-account", Object.assign(
    () => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(AccountMenu, { router }),
    { displayName: src_name }
  ));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});