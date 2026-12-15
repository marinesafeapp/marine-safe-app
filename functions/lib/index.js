"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.escalateOverdueTrips = void 0;
const app_1 = require("firebase-admin/app");
const escalateOverdueTrips_1 = require("./escalateOverdueTrips");
Object.defineProperty(exports, "escalateOverdueTrips", { enumerable: true, get: function () { return escalateOverdueTrips_1.escalateOverdueTrips; } });
(0, app_1.initializeApp)();
//# sourceMappingURL=index.js.map