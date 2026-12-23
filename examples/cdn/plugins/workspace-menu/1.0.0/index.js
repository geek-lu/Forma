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
				__WEBPACK_EXTERNAL_MODULE__708__.BarChart3Icon = module.BarChart3Icon;
				__WEBPACK_EXTERNAL_MODULE__708__.BoxesIcon = module.BoxesIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.ChevronDownIcon = module.ChevronDownIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.LayoutDashboardIcon = module.LayoutDashboardIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.OrdersIcon = module.OrdersIcon;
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




const src_name = "workspace-menu";
const inject = ["slot", "router"];
const MENU_GROUPS = [
  {
    id: "workspace",
    label: "\u5DE5\u4F5C\u53F0",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.LayoutDashboardIcon,
    items: [
      { label: "\u9996\u9875", path: "/" },
      { label: "\u6570\u636E\u6982\u89C8", path: "/dashboard" }
    ]
  },
  {
    id: "orders",
    label: "\u8BA2\u5355\u7BA1\u7406",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.OrdersIcon,
    items: [
      { label: "\u8BA2\u5355\u5217\u8868", path: "/order" },
      { label: "\u552E\u540E\u7BA1\u7406", path: "/after-sales" }
    ]
  },
  {
    id: "customers",
    label: "\u5BA2\u6237\u8FD0\u8425",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.UsersIcon,
    items: [
      { label: "\u5BA2\u6237\u5217\u8868", path: "/customers" },
      { label: "\u5BA2\u6237\u5206\u7FA4", path: "/customers/segments" }
    ]
  },
  {
    id: "products",
    label: "\u5546\u54C1\u7BA1\u7406",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BoxesIcon,
    items: [
      { label: "\u5546\u54C1\u5217\u8868", path: "/products" },
      { label: "\u5E93\u5B58\u7BA1\u7406", path: "/products/inventory" }
    ]
  },
  {
    id: "analytics",
    label: "\u6570\u636E\u5206\u6790",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BarChart3Icon,
    items: [
      { label: "\u7ECF\u8425\u5206\u6790", path: "/analytics" },
      { label: "\u62A5\u8868\u4E2D\u5FC3", path: "/analytics/reports" }
    ]
  },
  {
    id: "settings",
    label: "\u7CFB\u7EDF\u8BBE\u7F6E",
    icon: _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SettingsIcon,
    items: [
      { label: "\u57FA\u7840\u8BBE\u7F6E", path: "/settings" },
      { label: "\u89D2\u8272\u6743\u9650", path: "/settings/permissions" }
    ]
  }
];
const MENU_ITEMS = MENU_GROUPS.flatMap((group) => group.items);
const DEFAULT_EXPANDED_GROUP = "workspace";
function normalizePathname(raw) {
  const [pathname = ""] = raw.split(/[?#]/);
  if (!pathname) return "/";
  const prefixed = pathname.startsWith("/") ? pathname : "/" + pathname;
  if (prefixed.length > 1 && prefixed.endsWith("/")) {
    return prefixed.replace(/\/+$/, "") || "/";
  }
  return prefixed;
}
function resolveActiveTarget(pathname) {
  let active = null;
  for (const item of MENU_ITEMS) {
    const matched = pathname === item.path || item.path !== "/" && pathname.startsWith(item.path + "/");
    if (matched && (!active || item.path.length > active.length)) {
      active = item.path;
    }
  }
  return active;
}
function groupIdForTarget(target) {
  if (!target) return null;
  for (const group of MENU_GROUPS) {
    if (group.items.some((item) => item.path === target)) return group.id;
  }
  return null;
}
function useRoutePath(router) {
  const subscribe = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)((listener) => router.subscribe(listener), [router]);
  const getSnapshot = (0,react__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => router.getPath(), [router]);
  return (0,react__WEBPACK_IMPORTED_MODULE_1__.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
}
function SidebarMenu({ router, onNavigate }) {
  const currentPath = useRoutePath(router);
  const pathname = normalizePathname(currentPath);
  const activeTarget = resolveActiveTarget(pathname);
  const activeGroupId = groupIdForTarget(activeTarget);
  const [expandedGroups, setExpandedGroups] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(() => {
    const initial = /* @__PURE__ */ new Set([DEFAULT_EXPANDED_GROUP]);
    if (activeGroupId) initial.add(activeGroupId);
    return initial;
  });
  (0,react__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!activeGroupId) return;
    setExpandedGroups((previous) => {
      if (previous.has(activeGroupId)) return previous;
      const next = new Set(previous);
      next.add(activeGroupId);
      return next;
    });
  }, [activeGroupId, pathname]);
  const toggleGroup = (groupId) => {
    setExpandedGroups((previous) => {
      const next = new Set(previous);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };
  const navigateTo = (target) => {
    onNavigate?.();
    router.push(target);
  };
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
    "nav",
    {
      "aria-label": "\u4E3B\u5BFC\u822A",
      className: "flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain py-1",
      children: MENU_GROUPS.map((group) => {
        const expanded = expandedGroups.has(group.id);
        const groupActive = group.id === activeGroupId;
        const panelId = "workspace-menu-" + group.id;
        const GroupIcon = group.icon;
        return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex min-w-0 flex-col", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
            "button",
            {
              type: "button",
              "aria-expanded": expanded,
              "aria-controls": panelId,
              onClick: () => toggleGroup(group.id),
              className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                "flex h-9 w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 text-left text-[12.5px] font-medium tracking-wide transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/50",
                groupActive ? "text-sidebar-foreground" : "text-sidebar-foreground/60"
              ),
              children: [
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                  GroupIcon,
                  {
                    className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                      "size-4 shrink-0 transition-colors",
                      groupActive ? "text-sidebar-primary" : "text-sidebar-foreground/45"
                    ),
                    "aria-hidden": "true"
                  }
                ),
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "min-w-0 flex-1 truncate", children: group.label }),
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                  _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.ChevronDownIcon,
                  {
                    className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                      "size-3.5 shrink-0 text-sidebar-foreground/35 transition-transform duration-200",
                      expanded && "rotate-180"
                    ),
                    "aria-hidden": "true"
                  }
                )
              ]
            }
          ),
          expanded && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            "ul",
            {
              id: panelId,
              className: "mt-1 ml-4 flex min-w-0 flex-col gap-0.5 border-l border-sidebar-border pl-2",
              children: group.items.map((item) => {
                const active = item.path === activeTarget;
                return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("li", { className: "min-w-0", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
                  "button",
                  {
                    type: "button",
                    "aria-current": active ? "page" : void 0,
                    onClick: () => navigateTo(item.path),
                    className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                      "relative flex h-8 w-full min-w-0 items-center rounded-md px-2.5 text-left text-[12.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/50",
                      active ? "bg-sidebar-accent font-medium text-sidebar-primary shadow-xs" : "text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    ),
                    children: [
                      active && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
                        "span",
                        {
                          "aria-hidden": "true",
                          className: "absolute top-1/2 left-0 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-sidebar-primary"
                        }
                      ),
                      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "min-w-0 truncate", children: item.label })
                    ]
                  }
                ) }, item.path);
              })
            }
          )
        ] }, group.id);
      })
    }
  );
}
function apply(ctx) {
  const { slot, router } = ctx;
  slot.register("sidebar-menu", Object.assign(
    ({ onNavigate }) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(SidebarMenu, { router, onNavigate }),
    { displayName: src_name }
  ));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});