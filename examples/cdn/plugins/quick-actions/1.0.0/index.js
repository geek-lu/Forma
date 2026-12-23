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
				__WEBPACK_EXTERNAL_MODULE__726__.useId = module.useId;
				__WEBPACK_EXTERNAL_MODULE__726__.useState = module.useState;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Dialog = module.Dialog;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogClose = module.DialogClose;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogContent = module.DialogContent;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogDescription = module.DialogDescription;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogFooter = module.DialogFooter;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogHeader = module.DialogHeader;
				__WEBPACK_EXTERNAL_MODULE__708__.DialogTitle = module.DialogTitle;
				__WEBPACK_EXTERNAL_MODULE__708__.DownloadIcon = module.DownloadIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Input = module.Input;
				__WEBPACK_EXTERNAL_MODULE__708__.PlusIcon = module.PlusIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.SettingsIcon = module.SettingsIcon;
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




const src_name = "quick-actions";
const inject = ["slot", "router", "store"];
const ORDER_STATUSES = ["\u5F85\u4ED8\u6B3E", "\u5F85\u53D1\u8D27", "\u5DF2\u652F\u4ED8"];
const DEFAULT_STATUS = "\u5F85\u4ED8\u6B3E";
const ORDERS_KEY = "orders";
const ORDERS_PATH = "/order";
const SETTINGS_PATH = "/settings";
function readOrders(store) {
  const orders = store.get(ORDERS_KEY);
  return Array.isArray(orders) ? orders : [];
}
function nextOrderNumber(orders) {
  const used = /* @__PURE__ */ new Set();
  let max = 0;
  for (const order of orders) {
    const value = typeof order?.orderNumber === "string" ? order.orderNumber : "";
    if (!value) continue;
    used.add(value);
    const match = /^A-(\d+)$/.exec(value);
    if (match) {
      const sequence2 = Number.parseInt(match[1], 10);
      if (Number.isFinite(sequence2) && sequence2 > max) max = sequence2;
    }
  }
  let sequence = max + 1;
  let candidate = "A-" + String(sequence).padStart(3, "0");
  while (used.has(candidate)) {
    sequence += 1;
    candidate = "A-" + String(sequence).padStart(3, "0");
  }
  return candidate;
}
function escapeCell(value) {
  if (!/[",\n\r]/.test(value)) return value;
  return '"' + value.replace(/"/g, '""') + '"';
}
function exportOrdersCsv(store) {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return;
  if (typeof Blob === "undefined" || typeof document === "undefined") return;
  const orders = readOrders(store);
  const header = ["\u8BA2\u5355\u53F7", "\u5BA2\u6237", "\u91D1\u989D", "\u72B6\u6001", "\u4E0B\u5355\u65F6\u95F4"];
  const rows = orders.map((order) => [
    order.orderNumber ?? "",
    order.customer ?? "",
    typeof order.amount === "number" ? order.amount.toFixed(2) : String(order.amount ?? ""),
    order.status ?? "",
    order.createdAt ?? ""
  ]);
  const csv = "\uFEFF" + [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "forma-orders.csv";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
}
function isValidAmount(amount) {
  if (amount.trim() === "") return false;
  const value = Number(amount);
  return Number.isFinite(value) && value >= 1;
}
function createQuickActions({ router, store }) {
  return function QuickActions({ onNavigate }) {
    const [open, setOpen] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
    const [customer, setCustomer] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("");
    const [amount, setAmount] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)("");
    const [status, setStatus] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(DEFAULT_STATUS);
    const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
    const fieldId = (0,react__WEBPACK_IMPORTED_MODULE_1__.useId)();
    const customerId = fieldId + "-customer";
    const amountId = fieldId + "-amount";
    const statusId = fieldId + "-status";
    const resetForm = () => {
      setCustomer("");
      setAmount("");
      setStatus(DEFAULT_STATUS);
      setError(null);
    };
    const handleOpenChange = (nextOpen) => {
      setOpen(nextOpen);
      if (!nextOpen) setError(null);
    };
    const handleSubmit = (event) => {
      event.preventDefault();
      const trimmedCustomer = customer.trim();
      const customerMissing = trimmedCustomer === "";
      const amountMissing = !isValidAmount(amount);
      if (customerMissing && amountMissing) {
        setError("\u8BF7\u586B\u5199\u5BA2\u6237\u59D3\u540D\u548C\u8BA2\u5355\u91D1\u989D");
        return;
      }
      if (customerMissing) {
        setError("\u8BF7\u586B\u5199\u5BA2\u6237\u59D3\u540D");
        return;
      }
      if (amountMissing) {
        setError("\u8BA2\u5355\u91D1\u989D\u9700\u4E3A\u4E0D\u4F4E\u4E8E 1 \u7684\u6570\u5B57");
        return;
      }
      const parsedAmount = Number(amount);
      const existing = readOrders(store);
      const orderNumber = nextOrderNumber(existing);
      const normalizedAmount = Math.round(parsedAmount * 100) / 100;
      const order = {
        orderNumber,
        customer: trimmedCustomer,
        amount: normalizedAmount,
        status,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        payment: "\u5728\u7EBF\u652F\u4ED8",
        items: [{
          name: "Forma \u6F14\u793A\u5546\u54C1",
          sku: "FRM-DEMO",
          quantity: 1,
          price: normalizedAmount
        }]
      };
      store.set(ORDERS_KEY, [order, ...existing]);
      setOpen(false);
      resetForm();
      onNavigate?.();
      router.push(ORDERS_PATH);
    };
    const buttonClass = "h-8 w-full min-w-0 justify-start gap-2 px-2 text-[12.5px]";
    const customerInvalid = error !== null && customer.trim() === "";
    const amountInvalid = error !== null && !isValidAmount(amount);
    return /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "flex min-w-0 shrink-0 flex-col gap-1", children: [
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { className: "px-2 text-[11px] font-medium tracking-wide text-muted-foreground", children: "\u5E38\u7528\u529F\u80FD" }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          className: buttonClass,
          onClick: () => {
            setError(null);
            setOpen(true);
          },
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.PlusIcon, { className: "size-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "truncate", children: "\u65B0\u5EFA\u8BA2\u5355" })
          ]
        }
      ),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Dialog, { open, onOpenChange: handleOpenChange, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogContent, { className: "sm:max-w-md", children: [
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogHeader, { children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogTitle, { children: "\u65B0\u5EFA\u8BA2\u5355" }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogDescription, { children: "\u586B\u5199\u8BA2\u5355\u4FE1\u606F\uFF0C\u521B\u5EFA\u540E\u4F1A\u5199\u5165\u8BA2\u5355\u5217\u8868\u5E76\u8DF3\u8F6C\u67E5\u770B\u3002" })
        ] }),
        /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("form", { onSubmit: handleSubmit, noValidate: true, className: "grid gap-4", children: [
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "grid gap-1.5", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("label", { htmlFor: customerId, className: "text-sm leading-none font-medium", children: "\u5BA2\u6237\u59D3\u540D" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
              _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Input,
              {
                id: customerId,
                name: "customer",
                value: customer,
                onChange: (event) => setCustomer(event.target.value),
                placeholder: "\u8BF7\u8F93\u5165\u5BA2\u6237\u59D3\u540D",
                required: true,
                "aria-invalid": customerInvalid || void 0
              }
            )
          ] }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "grid gap-1.5", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("label", { htmlFor: amountId, className: "text-sm leading-none font-medium", children: "\u8BA2\u5355\u91D1\u989D" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
              _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Input,
              {
                id: amountId,
                name: "amount",
                type: "number",
                min: 1,
                step: 0.01,
                value: amount,
                onChange: (event) => setAmount(event.target.value),
                placeholder: "\u8BF7\u8F93\u5165\u8BA2\u5355\u91D1\u989D",
                required: true,
                "aria-invalid": amountInvalid || void 0
              }
            )
          ] }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)("div", { className: "grid gap-1.5", children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("label", { htmlFor: statusId, className: "text-sm leading-none font-medium", children: "\u521D\u59CB\u72B6\u6001" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(
              "select",
              {
                id: statusId,
                name: "status",
                value: status,
                onChange: (event) => setStatus(event.target.value),
                className: "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm",
                children: ORDER_STATUSES.map((option) => /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("option", { value: option, children: option }, option))
              }
            )
          ] }),
          error && /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("p", { role: "alert", className: "rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive", children: error }),
          /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogFooter, { children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DialogClose, { asChild: true, children: /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button, { type: "button", variant: "outline", children: "\u53D6\u6D88" }) }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button, { type: "submit", children: "\u521B\u5EFA\u8BA2\u5355" })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          className: buttonClass,
          onClick: () => exportOrdersCsv(store),
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.DownloadIcon, { className: "size-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "truncate", children: "\u5BFC\u51FA\u8BA2\u5355" })
          ]
        }
      ),
      /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsxs)(
        _forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.Button,
        {
          type: "button",
          variant: "ghost",
          size: "sm",
          className: buttonClass,
          onClick: () => {
            onNavigate?.();
            router.push(SETTINGS_PATH);
          },
          children: [
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)(_forma_example_ui__WEBPACK_IMPORTED_MODULE_2__.SettingsIcon, { className: "size-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_0__.jsx)("span", { className: "truncate", children: "\u7CFB\u7EDF\u8BBE\u7F6E" })
          ]
        }
      )
    ] });
  };
}
function apply(ctx) {
  ctx.slot.register("sidebar-footer", Object.assign(createQuickActions(ctx), { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});