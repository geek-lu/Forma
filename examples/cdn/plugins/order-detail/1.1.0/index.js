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
				__WEBPACK_EXTERNAL_MODULE__726__.useSyncExternalStore = module.useSyncExternalStore;
			},
			function(module) {
				__WEBPACK_EXTERNAL_MODULE__708__.Badge = module.Badge;
				__WEBPACK_EXTERNAL_MODULE__708__.Button = module.Button;
				__WEBPACK_EXTERNAL_MODULE__708__.Card = module.Card;
				__WEBPACK_EXTERNAL_MODULE__708__.CardIcon = module.CardIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.ClockIcon = module.ClockIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.CloseIcon = module.CloseIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.MailIcon = module.MailIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.MapPinIcon = module.MapPinIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.PackageIcon = module.PackageIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.PhoneIcon = module.PhoneIcon;
				__WEBPACK_EXTERNAL_MODULE__708__.Sheet = module.Sheet;
				__WEBPACK_EXTERNAL_MODULE__708__.SheetContent = module.SheetContent;
				__WEBPACK_EXTERNAL_MODULE__708__.SheetDescription = module.SheetDescription;
				__WEBPACK_EXTERNAL_MODULE__708__.SheetHeader = module.SheetHeader;
				__WEBPACK_EXTERNAL_MODULE__708__.SheetTitle = module.SheetTitle;
				__WEBPACK_EXTERNAL_MODULE__708__.Skeleton = module.Skeleton;
				__WEBPACK_EXTERNAL_MODULE__708__.TruckIcon = module.TruckIcon;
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
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  apply: () => (/* binding */ apply),
  inject: () => (/* binding */ inject),
  name: () => (/* binding */ src_name)
});

;// ./src/service.ts

function createOrderDetail(ctx, apiBaseUrl) {
  const { store, http } = ctx;
  const listeners = /* @__PURE__ */ new Set();
  let current;
  let active = true;
  const notify = () => listeners.forEach((listener) => listener());
  const orders = () => store.get("orders") ?? [];
  const findOrder = (id) => orders().find((order) => order.orderNumber === id);
  function open(orderNumber) {
    const id = typeof orderNumber === "string" ? orderNumber.trim() : "";
    if (!id) throw new Error("\u8BA2\u5355\u53F7\u4E0D\u80FD\u4E3A\u7A7A");
    if (!active || id === current?.orderNumber) return;
    current = { orderNumber: id };
    notify();
    void loadOrder(current);
  }
  function close() {
    if (!current) return;
    current = void 0;
    notify();
  }
  async function loadOrder(selection) {
    const { orderNumber } = selection;
    const cached = findOrder(orderNumber);
    const order = cached ?? await http.get(
      `${apiBaseUrl}/orders/${encodeURIComponent(orderNumber)}`
    ).catch(() => void 0);
    if (!active || current !== selection) return;
    if (order?.orderNumber !== orderNumber) return close();
    if (!cached) store.set("orders", [...orders(), order]);
  }
  ctx.effect(() => () => {
    active = false;
    current = void 0;
    listeners.clear();
  });
  return {
    open,
    close,
    getCurrent: () => current?.orderNumber,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}

// EXTERNAL MODULE: external "react/jsx-runtime"
var jsx_runtime_ = __webpack_require__(929);
// EXTERNAL MODULE: external "react"
var external_react_ = __webpack_require__(726);
// EXTERNAL MODULE: external "@forma-example/ui"
var ui_ = __webpack_require__(708);
;// ./src/OrderDetailDrawer.tsx




function createOrderDetailDrawer(orderDetail, store) {
  const subscribe = store.subscribe.bind(store);
  const getOrders = () => store.get("orders");
  return function OrderDetailDrawer() {
    const current = (0,external_react_.useSyncExternalStore)(orderDetail.subscribe, orderDetail.getCurrent);
    const orders = (0,external_react_.useSyncExternalStore)(subscribe, getOrders);
    const order = orders?.find((item) => item.orderNumber === current);
    return /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Sheet, { open: Boolean(current), onOpenChange: (open) => {
      if (!open) orderDetail.close();
    }, children: /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.SheetContent, { side: "right", showCloseButton: false, className: "w-full gap-0 p-0 sm:max-w-md", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)(DetailHeader, { order, close: orderDetail.close }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "flex-1 overflow-y-auto bg-slate-50 px-5 py-4", children: order ? /* @__PURE__ */ (0,jsx_runtime_.jsx)(OrderSummary, { order }) : /* @__PURE__ */ (0,jsx_runtime_.jsx)(Loading, { orderNumber: current }) })
    ] }) });
  };
}
function OrderSummary({ order }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "grid gap-3", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(CustomerCard, { order }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(ItemsCard, { order }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(DeliveryCard, { order })
  ] });
}
function DetailHeader({ order, close }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.SheetHeader, { className: "flex-row items-start justify-between gap-3 border-b bg-background px-5 py-4", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "min-w-0", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "text-xs font-medium text-muted-foreground", children: "\u8BA2\u5355\u4FE1\u606F" }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.SheetTitle, { className: "mt-1 text-lg font-semibold tracking-tight", children: "\u8BA2\u5355\u8BE6\u60C5" }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.SheetDescription, { className: "sr-only", children: "\u67E5\u770B\u8BA2\u5355\u7684\u5BA2\u6237\u4FE1\u606F\u3001\u5546\u54C1\u6E05\u5355\u3001\u914D\u9001\u4E0E\u652F\u4ED8\u8BE6\u60C5\u3002" }),
      order && /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "font-mono text-xs font-semibold text-muted-foreground", children: order.orderNumber }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Badge, { variant: "outline", className: statusTone(order.status), children: order.status })
      ] })
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.Button, { variant: "outline", size: "sm", onClick: close, "aria-label": "\u5173\u95ED", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.CloseIcon, {}),
      "\u5173\u95ED"
    ] })
  ] });
}
function Loading({ orderNumber }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "grid gap-3", role: "status", "aria-live": "polite", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("p", { className: "text-xs text-muted-foreground", children: [
      "\u6B63\u5728\u52A0\u8F7D\u8BA2\u5355 ",
      orderNumber,
      "\u2026"
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Skeleton, { className: "h-24 rounded-xl" }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Skeleton, { className: "h-36 rounded-xl" }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.Skeleton, { className: "h-28 rounded-xl" })
  ] });
}
function CustomerCard({ order }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.Card, { className: "gap-0 rounded-xl p-4 shadow-xs", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "text-xs font-medium text-muted-foreground", children: "\u5BA2\u6237\u4FE1\u606F" }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mt-3 flex items-center gap-3", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "grid size-9 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white", children: order.customer.slice(0, 1) }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "min-w-0", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "text-sm font-semibold text-foreground", children: order.customer }),
        /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground", children: [
          order.email && /* @__PURE__ */ (0,jsx_runtime_.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.MailIcon, { className: "size-3.5" }),
            order.email
          ] }),
          order.phone && /* @__PURE__ */ (0,jsx_runtime_.jsxs)("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.PhoneIcon, { className: "size-3.5" }),
            order.phone
          ] }),
          !order.email && !order.phone && /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { children: "\u6682\u65E0\u8054\u7CFB\u65B9\u5F0F" })
        ] })
      ] })
    ] })
  ] });
}
function ItemsCard({ order }) {
  const items = order.items ?? [
    { name: "\u8BA2\u5355\u5546\u54C1", sku: order.orderNumber, quantity: 1, price: order.amount }
  ];
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.Card, { className: "gap-0 rounded-xl p-4 shadow-xs", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "text-xs font-medium text-muted-foreground", children: "\u5546\u54C1\u6E05\u5355" }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("span", { className: "text-xs text-muted-foreground", children: [
        items.length,
        " \u4EF6\u5546\u54C1"
      ] })
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("div", { className: "mt-3 grid gap-3", children: items.map((item) => /* @__PURE__ */ (0,jsx_runtime_.jsx)(ItemRow, { item }, `${item.sku}-${item.name}`)) }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mt-4 grid gap-1.5 border-t pt-3 text-xs", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex items-center justify-between text-muted-foreground", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { children: "\u5546\u54C1\u5408\u8BA1" }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "tabular-nums", children: formatCurrency(order.amount) })
      ] }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex items-center justify-between text-muted-foreground", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { children: "\u8FD0\u8D39" }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { children: "\u514D\u8FD0\u8D39" })
      ] }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "mt-1 flex items-center justify-between text-sm font-semibold text-foreground", children: [
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { children: "\u5B9E\u4ED8\u91D1\u989D" }),
        /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "tabular-nums", children: formatCurrency(order.amount) })
      ] })
    ] })
  ] });
}
function ItemRow({ item }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex items-center gap-3", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(ui_.PackageIcon, { className: "size-4" }) }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "truncate text-sm font-medium text-foreground", children: item.name }),
      /* @__PURE__ */ (0,jsx_runtime_.jsxs)("p", { className: "mt-0.5 text-xs text-muted-foreground", children: [
        item.sku,
        " \xB7 \xD7",
        item.quantity
      ] })
    ] }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "shrink-0 text-sm font-semibold text-foreground tabular-nums", children: formatCurrency(item.price * item.quantity) })
  ] });
}
function DeliveryCard({ order }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)(ui_.Card, { className: "gap-3 rounded-xl p-4 shadow-xs", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(InfoRow, { icon: ui_.MapPinIcon, label: "\u914D\u9001\u5730\u5740", value: order.address ?? "\u5F85\u8865\u5145\u914D\u9001\u5730\u5740" }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(InfoRow, { icon: ui_.CardIcon, label: "\u652F\u4ED8\u65B9\u5F0F", value: order.payment ?? "\u5728\u7EBF\u652F\u4ED8" }),
    /* @__PURE__ */ (0,jsx_runtime_.jsx)(InfoRow, { icon: ui_.ClockIcon, label: "\u4E0B\u5355\u65F6\u95F4", value: formatDate(order.createdAt) }),
    order.note && /* @__PURE__ */ (0,jsx_runtime_.jsx)(InfoRow, { icon: ui_.TruckIcon, label: "\u8BA2\u5355\u5907\u6CE8", value: order.note })
  ] });
}
function InfoRow({ icon: Icon, label, value }) {
  return /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "flex items-start gap-3", children: [
    /* @__PURE__ */ (0,jsx_runtime_.jsx)("span", { className: "mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground", children: /* @__PURE__ */ (0,jsx_runtime_.jsx)(Icon, { className: "size-3.5" }) }),
    /* @__PURE__ */ (0,jsx_runtime_.jsxs)("div", { className: "min-w-0", children: [
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "text-xs text-muted-foreground", children: label }),
      /* @__PURE__ */ (0,jsx_runtime_.jsx)("p", { className: "mt-0.5 text-sm leading-5 text-foreground", children: value })
    ] })
  ] });
}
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
    year: "numeric",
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

;// ./src/index.tsx



const src_name = "order-detail";
const inject = ["slot", "http", "store"];
function apply(ctx, { apiBaseUrl = "/api" } = {}) {
  if (!apiBaseUrl.trim()) throw new Error("order-detail.config.apiBaseUrl \u4E0D\u80FD\u4E3A\u7A7A");
  const orderDetail = createOrderDetail(ctx, apiBaseUrl);
  ctx.provide("orderDetail", orderDetail);
  const Drawer = createOrderDetailDrawer(orderDetail, ctx.store);
  ctx.slot.register("overlays", Object.assign(Drawer, { displayName: src_name }));
}

/******/ 	return __webpack_exports__;
/******/ })()

			);
		}
	};
});