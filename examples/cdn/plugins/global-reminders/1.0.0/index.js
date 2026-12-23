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
				__WEBPACK_EXTERNAL_MODULE__708__.AlarmClockIcon = module.AlarmClockIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.CheckCheckIcon = module.CheckCheckIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.CheckIcon = module.CheckIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Popover = module.Popover;
				__WEBPACK_EXTERNAL_MODULE__708__.PopoverContent = module.PopoverContent;
				__WEBPACK_EXTERNAL_MODULE__708__.PopoverTrigger = module.PopoverTrigger;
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




const initialReminders = [
  {
    id: "promotion-review",
    title: "15:00 \u5927\u4FC3\u590D\u76D8\u4F1A",
    time: "\u4ECA\u5929 15:00",
    description: "\u4F1A\u8BAE\u5BA4 A \xB7 \u4E0E\u8FD0\u8425\u3001\u6295\u653E\u56E2\u961F\u540C\u6B65\u5927\u4FC3\u6570\u636E\u3002",
    status: "active"
  },
  {
    id: "contract-renewal",
    title: "\u5408\u540C\u7EED\u7B7E\u622A\u6B62\u63D0\u9192",
    time: "\u4ECA\u5929 18:00",
    description: "\u534E\u4E1C\u4ED3\u914D\u670D\u52A1\u5408\u540C\u4ECA\u5929\u5230\u671F\uFF0C\u8BF7\u786E\u8BA4\u7EED\u7B7E\u8FDB\u5EA6\u3002",
    status: "active"
  },
  {
    id: "weekly-report",
    title: "\u5468\u62A5\u63D0\u4EA4",
    time: "\u6628\u5929 17:30",
    description: "\u672C\u5468\u8FD0\u8425\u5468\u62A5\u5DF2\u63D0\u4EA4\u3002",
    status: "done"
  }
];
const src_name = "global-reminders";
const inject = ["slot"];
function GlobalReminders() {
  const [reminders, setReminders] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(initialReminders);
  const active = reminders.filter((item) => item.status === "active").length;
  const completeReminder = (id) => {
    setReminders((current) => current.map((item) => item.id === id ? { ...item, status: "done" } : item));
  };
  const completeAll = () => {
    setReminders((current) => current.map((item) => ({ ...item, status: "done" })));
  };
  const restoreReminders = () => {
    setReminders(initialReminders);
  };
  return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Popover, { children: [
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
      _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
      {
        variant: "ghost",
        size: "icon-sm",
        className: "relative",
        "aria-label": active > 0 ? `\u5168\u5C40\u63D0\u9192\uFF0C${active} \u6761\u5F85\u5904\u7406` : "\u5168\u5C40\u63D0\u9192",
        children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.AlarmClockIcon, {}),
          active > 0 && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Badge,
            {
              "aria-hidden": "true",
              className: "absolute -top-1 -right-1 h-4 min-w-4 justify-center rounded-full border-0 bg-blue-600 px-1 py-0 text-[10px] leading-none text-white tabular-nums",
              children: active
            }
          )
        ]
      }
    ) }),
    /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PopoverContent, { align: "end", className: "w-[360px] max-w-[calc(100vw-2rem)] gap-0 p-0", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("h2", { className: "text-sm font-semibold text-slate-900", children: "\u5168\u5C40\u63D0\u9192" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
          _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
          {
            variant: "ghost",
            size: "sm",
            className: "h-7 px-2 text-xs text-slate-600",
            disabled: active === 0,
            onClick: completeAll,
            children: "\u5168\u90E8\u5B8C\u6210"
          }
        )
      ] }),
      active > 0 ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("ul", { className: "max-h-80 overflow-y-auto py-1", children: reminders.map((item) => {
        const done = item.status === "done";
        return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("li", { className: "flex items-start gap-3 px-4 py-3", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            "span",
            {
              "aria-hidden": "true",
              className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                "mt-1.5 size-2 shrink-0 rounded-full",
                done ? "bg-slate-300" : "bg-blue-600"
              )
            }
          ),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)("min-w-0 flex-1", done && "opacity-60"), children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex items-baseline justify-between gap-2", children: [
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: (0,_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.cn)(
                "truncate text-sm",
                done ? "font-normal text-slate-600 line-through" : "font-medium text-slate-900"
              ), children: item.title }),
              /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "shrink-0 text-[11px] whitespace-nowrap text-muted-foreground", children: item.time })
            ] }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "mt-0.5 text-xs text-muted-foreground", children: item.description })
          ] }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
            _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
            {
              variant: "ghost",
              size: "icon-sm",
              className: "size-7 shrink-0 rounded-full text-slate-500 hover:text-slate-900",
              "aria-label": `\u5B8C\u6210\u63D0\u9192\uFF1A${item.title}`,
              disabled: done,
              onClick: () => completeReminder(item.id),
              children: done ? /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CheckCheckIcon, { className: "size-4" }) : /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CheckIcon, { className: "size-4" })
            }
          )
        ] }, item.id);
      }) }) : /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex flex-col items-center gap-2 px-6 py-8 text-center", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "grid size-10 place-items-center rounded-full bg-emerald-50 text-emerald-600", children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.CheckCheckIcon, { className: "size-5" }) }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "text-sm font-medium text-slate-900", children: "\u6240\u6709\u63D0\u9192\u5DF2\u5904\u7406" }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button, { variant: "outline", size: "sm", className: "mt-1", onClick: restoreReminders, children: "\u6062\u590D\u793A\u4F8B\u63D0\u9192" })
      ] })
    ] })
  ] });
}
function apply(ctx) {
  ctx.slot.register("topbar-actions", Object.assign(
    GlobalReminders,
    { displayName: "global-reminders" }
  ));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});