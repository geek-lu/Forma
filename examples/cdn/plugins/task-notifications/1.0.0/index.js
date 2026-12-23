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
				__WEBPACK_EXTERNAL_MODULE__708__.BellIcon = module.BellIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Popover = module.Popover;
				__WEBPACK_EXTERNAL_MODULE__708__.PopoverContent = module.PopoverContent;
				__WEBPACK_EXTERNAL_MODULE__708__.PopoverTrigger = module.PopoverTrigger;
				__WEBPACK_EXTERNAL_MODULE__708__.Separator = module.Separator;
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




const initialNotifications = [
  {
    id: "order-a-001",
    title: "\u8BA2\u5355 A-001 \u7B49\u5F85\u53D1\u8D27",
    description: "\u8BA2\u5355\u5DF2\u652F\u4ED8\uFF0C\u7B49\u5F85\u4ED3\u5E93\u5B89\u6392\u51FA\u5E93\u4E0E\u7269\u6D41\u63FD\u6536\u3002",
    time: "5 \u5206\u949F\u524D",
    read: false
  },
  {
    id: "order-a-008",
    title: "\u65B0\u8BA2\u5355 A-008 \u5DF2\u652F\u4ED8",
    description: "\u5BA2\u6237\u5DF2\u5B8C\u6210\u652F\u4ED8\uFF0C\u53EF\u4EE5\u5F00\u59CB\u5907\u8D27\u3002",
    time: "22 \u5206\u949F\u524D",
    read: false
  },
  {
    id: "stock-cable-set",
    title: "\u5E93\u5B58\u9884\u8B66\uFF1A\u684C\u9762\u7406\u7EBF\u5957\u88C5",
    description: "\u5F53\u524D\u5E93\u5B58\u4F4E\u4E8E\u5B89\u5168\u9608\u503C\uFF0C\u8BF7\u53CA\u65F6\u8865\u8D27\u3002",
    time: "1 \u5C0F\u65F6\u524D",
    read: true
  }
];
const src_name = "task-notifications";
const inject = ["slot", "router"];
function TaskNotifications({ router }) {
  const [open, setOpen] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [notifications, setNotifications] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(initialNotifications);
  const unread = notifications.filter((item) => !item.read).length;
  const markRead = (id) => {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item));
  };
  const openNotification = (id) => {
    markRead(id);
    setOpen(false);
    router.push("/order");
  };
  const markAllRead = () => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  };
  const viewAll = () => {
    setOpen(false);
    router.push("/order");
  };
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Popover, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
      _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
      {
        variant: "ghost",
        size: "icon-sm",
        className: "relative",
        "aria-label": unread > 0 ? `\u4EFB\u52A1\u901A\u77E5\uFF0C${unread} \u6761\u672A\u8BFB` : "\u4EFB\u52A1\u901A\u77E5",
        children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.BellIcon, {}),
          unread > 0 && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Badge,
            {
              "aria-hidden": "true",
              className: "absolute -top-1 -right-1 h-4 min-w-4 justify-center rounded-full border-0 bg-blue-600 px-1 py-0 text-[10px] leading-none text-white tabular-nums",
              children: unread
            }
          )
        ]
      }
    ) }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PopoverContent, { align: "end", className: "w-[360px] max-w-[calc(100vw-2rem)] gap-0 p-0", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("h2", { className: "text-sm font-semibold text-slate-900", children: "\u4EFB\u52A1\u901A\u77E5" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
          _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
          {
            variant: "ghost",
            size: "sm",
            className: "h-7 px-2 text-xs text-slate-600",
            disabled: unread === 0,
            onClick: markAllRead,
            children: "\u5168\u90E8\u5DF2\u8BFB"
          }
        )
      ] }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("ul", { className: "max-h-80 overflow-y-auto py-1", children: notifications.map((item) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("li", { children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => openNotification(item.id),
          className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
            "flex w-full items-start gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
            item.read && "opacity-60"
          ),
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
              "span",
              {
                "aria-hidden": "true",
                className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  item.read ? "bg-slate-300" : "bg-blue-600"
                )
              }
            ),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("span", { className: "flex items-baseline justify-between gap-2", children: [
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                  "truncate text-sm",
                  item.read ? "font-normal text-slate-600" : "font-medium text-slate-900"
                ), children: item.title }),
                /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "shrink-0 text-[11px] whitespace-nowrap text-muted-foreground", children: item.time })
              ] }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: item.description })
            ] })
          ]
        }
      ) }, item.id)) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Separator, {}),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("div", { className: "p-1.5", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          variant: "ghost",
          className: "h-8 w-full text-sm text-slate-700",
          onClick: viewAll,
          children: "\u67E5\u770B\u5168\u90E8\u4EFB\u52A1"
        }
      ) })
    ] })
  ] });
}
function apply(ctx) {
  const router = ctx.router;
  ctx.slot.register("topbar-actions", Object.assign(
    () => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(TaskNotifications, { router }),
    { displayName: src_name }
  ));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});