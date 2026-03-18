"use strict";
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolCall = void 0;
var typeorm_1 = require("typeorm");
var agent_run_entity_1 = require("./agent-run.entity");
var ToolCall = function () {
    var _classDecorators = [(0, typeorm_1.Entity)({ name: 'tool_calls' })];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var _id_decorators;
    var _id_initializers = [];
    var _id_extraInitializers = [];
    var _agentRun_decorators;
    var _agentRun_initializers = [];
    var _agentRun_extraInitializers = [];
    var _stepNumber_decorators;
    var _stepNumber_initializers = [];
    var _stepNumber_extraInitializers = [];
    var _toolName_decorators;
    var _toolName_initializers = [];
    var _toolName_extraInitializers = [];
    var _input_decorators;
    var _input_initializers = [];
    var _input_extraInitializers = [];
    var _output_decorators;
    var _output_initializers = [];
    var _output_extraInitializers = [];
    var _createdAt_decorators;
    var _createdAt_initializers = [];
    var _createdAt_extraInitializers = [];
    var ToolCall = _classThis = /** @class */ (function () {
        function ToolCall_1() {
            this.id = __runInitializers(this, _id_initializers, void 0);
            this.agentRun = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _agentRun_initializers, void 0));
            this.stepNumber = (__runInitializers(this, _agentRun_extraInitializers), __runInitializers(this, _stepNumber_initializers, void 0));
            this.toolName = (__runInitializers(this, _stepNumber_extraInitializers), __runInitializers(this, _toolName_initializers, void 0));
            this.input = (__runInitializers(this, _toolName_extraInitializers), __runInitializers(this, _input_initializers, void 0));
            this.output = (__runInitializers(this, _input_extraInitializers), __runInitializers(this, _output_initializers, void 0));
            this.createdAt = (__runInitializers(this, _output_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
            __runInitializers(this, _createdAt_extraInitializers);
        }
        return ToolCall_1;
    }());
    __setFunctionName(_classThis, "ToolCall");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _id_decorators = [(0, typeorm_1.PrimaryGeneratedColumn)('uuid')];
        _agentRun_decorators = [(0, typeorm_1.ManyToOne)(function () { return agent_run_entity_1.AgentRun; }, function (run) { return run.toolCalls; }, { nullable: false })];
        _stepNumber_decorators = [(0, typeorm_1.Column)({ type: 'int' })];
        _toolName_decorators = [(0, typeorm_1.Column)()];
        _input_decorators = [(0, typeorm_1.Column)({ type: 'jsonb' })];
        _output_decorators = [(0, typeorm_1.Column)({ type: 'jsonb' })];
        _createdAt_decorators = [(0, typeorm_1.CreateDateColumn)()];
        __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: function (obj) { return "id" in obj; }, get: function (obj) { return obj.id; }, set: function (obj, value) { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
        __esDecorate(null, null, _agentRun_decorators, { kind: "field", name: "agentRun", static: false, private: false, access: { has: function (obj) { return "agentRun" in obj; }, get: function (obj) { return obj.agentRun; }, set: function (obj, value) { obj.agentRun = value; } }, metadata: _metadata }, _agentRun_initializers, _agentRun_extraInitializers);
        __esDecorate(null, null, _stepNumber_decorators, { kind: "field", name: "stepNumber", static: false, private: false, access: { has: function (obj) { return "stepNumber" in obj; }, get: function (obj) { return obj.stepNumber; }, set: function (obj, value) { obj.stepNumber = value; } }, metadata: _metadata }, _stepNumber_initializers, _stepNumber_extraInitializers);
        __esDecorate(null, null, _toolName_decorators, { kind: "field", name: "toolName", static: false, private: false, access: { has: function (obj) { return "toolName" in obj; }, get: function (obj) { return obj.toolName; }, set: function (obj, value) { obj.toolName = value; } }, metadata: _metadata }, _toolName_initializers, _toolName_extraInitializers);
        __esDecorate(null, null, _input_decorators, { kind: "field", name: "input", static: false, private: false, access: { has: function (obj) { return "input" in obj; }, get: function (obj) { return obj.input; }, set: function (obj, value) { obj.input = value; } }, metadata: _metadata }, _input_initializers, _input_extraInitializers);
        __esDecorate(null, null, _output_decorators, { kind: "field", name: "output", static: false, private: false, access: { has: function (obj) { return "output" in obj; }, get: function (obj) { return obj.output; }, set: function (obj, value) { obj.output = value; } }, metadata: _metadata }, _output_initializers, _output_extraInitializers);
        __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: function (obj) { return "createdAt" in obj; }, get: function (obj) { return obj.createdAt; }, set: function (obj, value) { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ToolCall = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ToolCall = _classThis;
}();
exports.ToolCall = ToolCall;
