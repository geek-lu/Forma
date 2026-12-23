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
				__WEBPACK_EXTERNAL_MODULE__708__.CheckIcon = module.CheckIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.ChevronDownIcon = module.ChevronDownIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenu = module.DropdownMenu;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuContent = module.DropdownMenuContent;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuItem = module.DropdownMenuItem;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuLabel = module.DropdownMenuLabel;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuSeparator = module.DropdownMenuSeparator;
				__WEBPACK_EXTERNAL_MODULE__708__.DropdownMenuTrigger = module.DropdownMenuTrigger;
				__WEBPACK_EXTERNAL_MODULE__708__.SettingsIcon = module.SettingsIcon;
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




const WORKSPACES = [
  { id: "east", name: "\u534E\u4E1C\u8FD0\u8425\u4E2D\u5FC3", short: "\u534E\u4E1C", region: "\u4E0A\u6D77 \xB7 \u676D\u5DDE", members: 24, tone: "bg-blue-600" },
  { id: "south", name: "\u534E\u5357\u589E\u957F\u7EC4", short: "\u534E\u5357", region: "\u6DF1\u5733 \xB7 \u5E7F\u5DDE", members: 12, tone: "bg-emerald-600" },
  { id: "demo", name: "\u6F14\u793A\u5DE5\u4F5C\u533A", short: "\u6F14\u793A", region: "\u672C\u5730\u6570\u636E", members: 3, tone: "bg-amber-600" }
];
const WORKSPACE_KEY = "workspace";
const src_name = "workspace-switcher";
const inject = ["slot", "store", "router"];
function createWorkspaceSwitcher({ router, store }) {
  return function WorkspaceSwitcher() {
    const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => store.subscribe(listener), [store]);
    const getSnapshot = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(
      () => store.get(WORKSPACE_KEY) ?? WORKSPACES[0],
      [store]
    );
    const workspace = (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
    const selectWorkspace = (next) => {
      if (next.id === workspace.id) return;
      store.set(WORKSPACE_KEY, next);
    };
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "px-2.5 pt-2.5 pb-1", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenu, { children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          type: "button",
          variant: "outline",
          "aria-label": "\u5207\u6362\u5DE5\u4F5C\u533A",
          className: "h-auto w-full justify-start gap-2.5 rounded-lg border-sidebar-border bg-background px-2.5 py-2 text-left shadow-xs hover:border-zinc-300 hover:bg-background",
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)("grid size-8 shrink-0 place-items-center rounded-md text-[11px] font-semibold text-white shadow-xs", workspace.tone), children: workspace.short }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "min-w-0 flex-1 text-left", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "block truncate text-[12.5px] leading-4 font-semibold text-foreground", children: workspace.name }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "mt-0.5 block truncate text-[11px] leading-4 text-muted-foreground", children: [
                workspace.region,
                " \xB7 ",
                workspace.members,
                " \u4EBA"
              ] })
            ] }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ChevronDownIcon, { className: "size-3.5 shrink-0 text-muted-foreground" })
          ]
        }
      ) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuContent, { align: "start", className: "w-60", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuLabel, { className: "text-[11px] font-medium tracking-wide text-muted-foreground", children: "\u5207\u6362\u5DE5\u4F5C\u533A" }),
        WORKSPACES.map((item) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuItem, { onSelect: () => selectWorkspace(item), className: "gap-2.5 py-2", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)("grid size-7 shrink-0 place-items-center rounded-md text-[10px] font-semibold text-white", item.tone), children: item.short }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "block truncate text-sm font-medium text-foreground", children: item.name }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "mt-0.5 block truncate text-xs text-muted-foreground", children: [
              item.region,
              " \xB7 ",
              item.members,
              " \u4EBA"
            ] })
          ] }),
          item.id === workspace.id && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CheckIcon, { className: "size-4 text-primary" })
        ] }, item.id)),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuSeparator, {}),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DropdownMenuItem, { onSelect: () => router.push("/settings"), className: "gap-2", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SettingsIcon, { className: "size-4 text-muted-foreground" }),
          "\u5DE5\u4F5C\u533A\u8BBE\u7F6E"
        ] })
      ] })
    ] }) });
  };
}
function apply(ctx) {
  const { store } = ctx;
  if (store.get(WORKSPACE_KEY) === void 0) {
    store.set(WORKSPACE_KEY, WORKSPACES[0]);
  }
  ctx.slot.register("sidebar-top", Object.assign(createWorkspaceSwitcher(ctx), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});