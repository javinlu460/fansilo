# API服务层

<cite>
**本文引用的文件**   
- [FansiloApplication.java](file://fansilo-server/src/main/java/com/fansilo/server/FansiloApplication.java)
- [Result.java](file://fansilo-server/src/main/java/com/fansilo/server/common/Result.java)
- [CorsConfig.java](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java)
- [application.yml](file://fansilo-server/src/main/resources/application.yml)
- [RecordController.java](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java)
- [SubscriptionController.java](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java)
- [UserController.java](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java)
- [RecordService.java](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java)
- [RecordServiceImpl.java](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java)
- [SubscriptionService.java](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java)
- [SubscriptionServiceImpl.java](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java)
- [SysUser.java](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java)
- [ShredRecord.java](file://fansilo-server/src/main/java/com/fansilo/server/entity/ShredRecord.java)
- [PayOrder.java](file://fansilo-server/src/main/java/com/fansilo/server/entity/PayOrder.java)
- [SubscriptionPlan.java](file://fansilo-server/src/main/java/com/fansilo/server/entity/SubscriptionPlan.java)
- [UserSubscription.java](file://fansilo-server/src/main/java/com/fansilo/server/entity/UserSubscription.java)
- [init.sql](file://fansilo-server/src/main/resources/sql/init.sql)
</cite>

## 更新摘要
**所做更改**   
- 更新了应用启动配置，添加了 MyBatis-Plus 的 MapperScan 注解
- 完善了数据库连接配置，包含 HikariCP 连接池参数
- 新增了微信小程序和 JWT 相关配置
- 增强了用户模块的登录注册功能，支持微信 OpenID 登录
- 完善了记录模块的分页查询和统计功能
- 优化了订阅模块的订单创建流程，包含事务处理
- 更新了数据库初始化脚本，包含完整的表结构和初始数据

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件聚焦于 fansilo-server 的 API 服务层，涵盖控制器、服务实现、数据模型与统一响应封装。该服务基于 Spring Boot + MyBatis-Plus 构建，提供用户登录与信息维护、粉碎记录管理、订阅套餐查询与下单等能力，并通过统一的 Result 结构对外暴露接口。服务采用分层架构设计，包含完整的数据库配置、跨域设置和日志配置。

## 项目结构
API 服务层采用典型的分层架构：
- 控制器层（controller）：接收 HTTP 请求，参数校验与组装，调用服务层并返回统一结果
- 服务层（service/impl）：业务编排与事务控制，访问 Mapper 完成数据操作
- 实体层（entity）：数据库表映射对象，包含逻辑删除和时间戳自动填充
- 配置与启动（config、resources、application.yml、FansiloApplication）：跨域、MyBatis-Plus、数据源、日志等基础配置
- 数据库初始化（sql）：完整的表结构定义和初始数据

```mermaid
graph TB
subgraph "应用入口与配置"
App["FansiloApplication"]
Cors["CorsConfig"]
Yml["application.yml"]
Sql["init.sql"]
end
subgraph "控制器层"
C_User["UserController"]
C_Record["RecordController"]
C_Sub["SubscriptionController"]
end
subgraph "服务层"
S_RecordI["RecordService(接口)"]
S_RecordImpl["RecordServiceImpl"]
S_SubI["SubscriptionService(接口)"]
S_SubImpl["SubscriptionServiceImpl"]
end
subgraph "数据层"
M_UserMapper["SysUserMapper"]
M_RecordMapper["ShredRecordMapper"]
M_PlanMapper["SubscriptionPlanMapper"]
M_OrderMapper["PayOrderMapper"]
M_SubMapper["UserSubscriptionMapper"]
end
subgraph "实体层"
E_User["SysUser"]
E_Record["ShredRecord"]
E_Plan["SubscriptionPlan"]
E_Order["PayOrder"]
E_Sub["UserSubscription"]
end
App --> Cors
App --> Yml
App --> Sql
C_User --> S_RecordI
C_Record --> S_RecordI
C_Sub --> S_SubI
S_RecordI --> S_RecordImpl
S_SubI --> S_SubImpl
S_RecordImpl --> M_RecordMapper
S_RecordImpl --> M_UserMapper
S_SubImpl --> M_PlanMapper
S_SubImpl --> M_OrderMapper
S_SubImpl --> M_SubMapper
S_SubImpl --> M_UserMapper
S_RecordImpl --> E_Record
S_RecordImpl --> E_User
S_SubImpl --> E_Plan
S_SubImpl --> E_Order
S_SubImpl --> E_Sub
```

**图表来源**
- [FansiloApplication.java:1-14](file://fansilo-server/src/main/java/com/fansilo/server/FansiloApplication.java#L1-L14)
- [CorsConfig.java:1-23](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java#L1-L23)
- [application.yml:1-52](file://fansilo-server/src/main/resources/application.yml#L1-L52)
- [init.sql:1-115](file://fansilo-server/src/main/resources/sql/init.sql#L1-L115)
- [RecordController.java:1-97](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L1-L97)
- [SubscriptionController.java:1-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L1-L71)
- [UserController.java:1-116](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L1-L116)
- [RecordService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java#L1-L31)
- [RecordServiceImpl.java:1-103](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L1-L103)
- [SubscriptionService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java#L1-L31)
- [SubscriptionServiceImpl.java:1-144](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L1-L144)
- [SysUser.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java#L1-L44)
- [ShredRecord.java:1-35](file://fansilo-server/src/main/java/com/fansilo/server/entity/ShredRecord.java#L1-L35)
- [SubscriptionPlan.java:1-45](file://fansilo-server/src/main/java/com/fansilo/server/entity/SubscriptionPlan.java#L1-L45)
- [PayOrder.java:1-42](file://fansilo-server/src/main/java/com/fansilo/server/entity/PayOrder.java#L1-L42)
- [UserSubscription.java:1-43](file://fansilo-server/src/main/java/com/fansilo/server/entity/UserSubscription.java#L1-L43)

**章节来源**
- [FansiloApplication.java:1-14](file://fansilo-server/src/main/java/com/fansilo/server/FansiloApplication.java#L1-L14)
- [application.yml:1-52](file://fansilo-server/src/main/resources/application.yml#L1-L52)

## 核心组件
- 统一响应封装 Result：为所有接口提供一致的 code/message/data 结构，便于前端处理成功与失败场景
- 控制器层：
  - UserController：微信登录/注册、获取与更新用户信息，支持 OpenID 唯一性验证
  - RecordController：添加/分页查询/删除粉碎记录，以及统计信息计算
  - SubscriptionController：检查订阅状态、获取套餐列表、创建订单、取消订阅
- 服务层：
  - RecordService/RecordServiceImpl：记录新增、分页查询、删除、统计计算，包含事务管理
  - SubscriptionService/SubscriptionServiceImpl：订阅状态检查、套餐列表、下单流程、取消订阅，使用事务保证数据一致性
- 实体层：用户、粉碎记录、支付订单、订阅套餐、用户订阅等数据模型，支持逻辑删除和自动时间戳
- 配置：
  - CorsConfig：全局跨域策略，支持所有来源和方法
  - application.yml：端口、上下文路径、数据源、HikariCP、MyBatis-Plus 配置、日志级别、微信小程序和 JWT 配置
  - init.sql：完整的数据库表结构和初始数据

**章节来源**
- [Result.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/common/Result.java#L1-L44)
- [UserController.java:1-116](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L1-L116)
- [RecordController.java:1-97](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L1-L97)
- [SubscriptionController.java:1-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L1-L71)
- [RecordService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java#L1-L31)
- [RecordServiceImpl.java:1-103](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L1-L103)
- [SubscriptionService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java#L1-L31)
- [SubscriptionServiceImpl.java:1-144](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L1-L144)
- [CorsConfig.java:1-23](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java#L1-L23)
- [application.yml:1-52](file://fansilo-server/src/main/resources/application.yml#L1-L52)
- [init.sql:1-115](file://fansilo-server/src/main/resources/sql/init.sql#L1-L115)

## 架构总览
API 服务层遵循"控制器→服务→数据访问"的分层模式，通过统一响应体封装返回结果，使用 MyBatis-Plus 简化 CRUD 与分页，结合 HikariCP 连接池提升数据库访问性能。应用启动时扫描 Mapper 接口，配置跨域和数据库连接，提供完整的 RESTful API 接口。

```mermaid
classDiagram
class Result {
+int code
+String message
+T data
+ok()
+ok(data)
+fail(message)
+fail(code,message)
}
class SysUser {
+Long id
+String openid
+String unionId
+String nickName
+String avatarUrl
+String phone
+LocalDate firstUseDate
+LocalDateTime lastLoginTime
+Integer status
+Integer deleted
+LocalDateTime createTime
+LocalDateTime updateTime
}
class ShredRecord {
+Long id
+Long userId
+String stressText
+String emotion
+String wisdom
+Integer deleted
+LocalDateTime createTime
+LocalDateTime updateTime
}
class PayOrder {
+Long id
+String orderNo
+Long userId
+String planType
+Integer amount
+String status
+LocalDateTime payTime
+String transactionId
+Integer deleted
+LocalDateTime createTime
+LocalDateTime updateTime
}
class SubscriptionPlan {
+Long id
+String planType
+String planName
+Integer price
+Integer originalPrice
+Integer durationDays
+String description
+Integer sortOrder
+Integer status
+Integer deleted
+LocalDateTime createTime
+LocalDateTime updateTime
}
class UserSubscription {
+Long id
+Long userId
+String planType
+String planName
+String status
+LocalDateTime startAt
+LocalDateTime expireAt
+Integer autoRenew
+String orderNo
+Integer deleted
+LocalDateTime createTime
+LocalDateTime updateTime
}
class RecordController {
+addRecord(params)
+getRecords(page,pageSize)
+deleteRecord(params)
+getStats()
}
class RecordService {
+addRecord(userId,stressText,emotion,wisdom) Long
+getRecords(userId,page,pageSize) Page~ShredRecord~
+deleteRecord(userId,recordId) void
+getStats(userId) Map
}
class RecordServiceImpl {
+addRecord(...)
+getRecords(...)
+deleteRecord(...)
+getStats(...)
}
class SubscriptionController {
+checkSubscription()
+getPlans()
+createOrder(params)
+cancelSubscription()
}
class SubscriptionService {
+checkSubscription(userId) Map
+getPlans() Map[]
+createOrder(userId,planType) Map
+cancelSubscription(userId) void
}
class SubscriptionServiceImpl {
+checkSubscription(...)
+getPlans(...)
+createOrder(...)
+cancelSubscription(...)
}
RecordController --> RecordService : "调用"
RecordServiceImpl ..|> RecordService : "实现"
SubscriptionController --> SubscriptionService : "调用"
SubscriptionServiceImpl ..|> SubscriptionService : "实现"
RecordServiceImpl --> ShredRecord : "读写"
RecordServiceImpl --> SysUser : "读取"
SubscriptionServiceImpl --> SubscriptionPlan : "读取"
SubscriptionServiceImpl --> PayOrder : "写入"
SubscriptionServiceImpl --> UserSubscription : "写入"
SubscriptionServiceImpl --> SysUser : "读取"
```

**图表来源**
- [Result.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/common/Result.java#L1-L44)
- [SysUser.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java#L1-L44)
- [ShredRecord.java:1-35](file://fansilo-server/src/main/java/com/fansilo/server/entity/ShredRecord.java#L1-L35)
- [PayOrder.java:1-42](file://fansilo-server/src/main/java/com/fansilo/server/entity/PayOrder.java#L1-L42)
- [SubscriptionPlan.java:1-45](file://fansilo-server/src/main/java/com/fansilo/server/entity/SubscriptionPlan.java#L1-L45)
- [UserSubscription.java:1-43](file://fansilo-server/src/main/java/com/fansilo/server/entity/UserSubscription.java#L1-L43)
- [RecordController.java:1-97](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L1-L97)
- [RecordService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java#L1-L31)
- [RecordServiceImpl.java:1-103](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L1-L103)
- [SubscriptionController.java:1-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L1-L71)
- [SubscriptionService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java#L1-L31)
- [SubscriptionServiceImpl.java:1-144](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L1-L144)

## 详细组件分析

### 应用启动与配置
- 应用入口：FansiloApplication 类使用 @SpringBootApplication 和 @MapperScan 注解，自动扫描 Mapper 接口
- 跨域配置：CorsConfig 允许所有来源、方法和头部，支持凭证传递
- 数据库配置：application.yml 中配置 MySQL 连接、HikariCP 连接池参数、MyBatis-Plus 行为
- 第三方集成：包含微信小程序 AppID/Secret 配置和 JWT Token 配置

**章节来源**
- [FansiloApplication.java:1-14](file://fansilo-server/src/main/java/com/fansilo/server/FansiloApplication.java#L1-L14)
- [CorsConfig.java:1-23](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java#L1-L23)
- [application.yml:1-52](file://fansilo-server/src/main/resources/application.yml#L1-L52)

### 用户模块（UserController）
- 功能要点
  - 微信登录/注册：根据 openid 查找或新建用户，更新昵称与头像，记录首次使用时间和最后登录时间
  - 获取用户信息：按 userId 查询并返回基本信息，包括首次使用日期
  - 更新用户信息：支持更新昵称与头像，包含空值检查
- 关键交互
  - 直接通过 SysUserMapper 进行单表查询与更新，未引入额外服务层
  - 使用 LambdaQueryWrapper 进行条件查询，确保 OpenID 唯一性

```mermaid
sequenceDiagram
participant Client as "客户端"
participant Controller as "UserController"
participant Mapper as "SysUserMapper"
Client->>Controller : POST /api/user/login {openid,nickName,avatarUrl}
Controller->>Mapper : selectOne(openid)
alt 新用户
Controller->>Mapper : insert(新用户)
else 已存在用户
Controller->>Mapper : updateById(更新时间戳/头像/昵称)
end
Controller-->>Client : Result.ok({userId,nickName,avatarUrl})
```

**图表来源**
- [UserController.java:28-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L28-L71)
- [SysUser.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java#L1-L44)

**章节来源**
- [UserController.java:1-116](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L1-L116)
- [SysUser.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java#L1-L44)

### 记录模块（RecordController + RecordService/Impl）
- 功能要点
  - 添加粉碎记录：在事务中更新用户首次使用日期（若为空），插入记录并返回 ID
  - 分页查询记录：按用户维度分页并按创建时间倒序，支持 hasMore 标识
  - 删除记录：校验归属权后删除，不存在或无权限抛出异常
  - 统计数据：总次数、使用天数、解压次数、今日次数，计算逻辑完善
- 关键交互
  - 控制器仅做参数解析与结果封装，业务逻辑在服务层实现
  - 使用 @Transactional 注解确保数据一致性

```mermaid
sequenceDiagram
participant Client as "客户端"
participant Ctrl as "RecordController"
participant Svc as "RecordServiceImpl"
participant UMapper as "SysUserMapper"
participant RMapper as "ShredRecordMapper"
Client->>Ctrl : POST /api/records/add {stressText,emotion,wisdom}
Ctrl->>Svc : addRecord(userId,...)
Svc->>UMapper : selectById(userId)
alt 首次使用日期为空
Svc->>UMapper : updateById(设置firstUseDate)
end
Svc->>RMapper : insert(记录)
Svc-->>Ctrl : recordId
Ctrl-->>Client : Result.ok({_id})
```

**图表来源**
- [RecordController.java:25-36](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L25-L36)
- [RecordServiceImpl.java:29-47](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L29-L47)
- [SysUser.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/entity/SysUser.java#L1-L44)
- [ShredRecord.java:1-35](file://fansilo-server/src/main/java/com/fansilo/server/entity/ShredRecord.java#L1-L35)

```mermaid
flowchart TD
Start(["进入 getStats"]) --> CountTotal["统计总粉碎次数"]
CountTotal --> GetUser["查询用户信息"]
GetUser --> CalcDays{"是否记录首次使用日期?"}
CalcDays --> |是| DaysCalc["计算使用天数"]
CalcDays --> SetRelief["设置解压次数=总次数"]
CalcDays --> TodayCount["统计今日次数"]
CalcDays --> ReturnStats["返回统计结果"]
CalcDays --> |否| NoDays["使用天数为0"]
NoDays --> SetRelief
SetRelief --> TodayCount
TodayCount --> ReturnStats
```

**图表来源**
- [RecordServiceImpl.java:71-101](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L71-L101)

**章节来源**
- [RecordController.java:1-97](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L1-L97)
- [RecordService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java#L1-L31)
- [RecordServiceImpl.java:1-103](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L1-L103)

### 订阅模块（SubscriptionController + SubscriptionService/Impl）
- 功能要点
  - 检查订阅状态：查询当前生效订阅，计算剩余天数，支持多种状态处理
  - 获取套餐列表：按排序顺序返回启用状态的套餐，转换为 Map 格式
  - 创建订单：生成订单号，写入支付订单与待支付订阅记录，返回支付参数（微信支付统一下单占位）
  - 取消订阅：将活跃订阅置为已取消并关闭自动续费
- 关键交互
  - 涉及多表写入（订单、订阅），使用事务保证一致性
  - 包含完整的异常处理和状态管理

```mermaid
sequenceDiagram
participant Client as "客户端"
participant Ctrl as "SubscriptionController"
participant Svc as "SubscriptionServiceImpl"
participant PlanMapper as "SubscriptionPlanMapper"
participant OrderMapper as "PayOrderMapper"
participant SubMapper as "UserSubscriptionMapper"
Client->>Ctrl : POST /api/subscription/createOrder {planType}
Ctrl->>Svc : createOrder(userId,planType)
Svc->>PlanMapper : selectOne(planType,status=1)
alt 套餐不存在
Svc-->>Ctrl : 抛出异常
else 套餐存在
Svc->>OrderMapper : insert(支付订单)
Svc->>SubMapper : insert(订阅记录,pending)
Svc-->>Ctrl : 返回支付参数
end
Ctrl-->>Client : Result.ok(payParams)
```

**图表来源**
- [SubscriptionController.java:46-53](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L46-L53)
- [SubscriptionServiceImpl.java:82-127](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L82-L127)
- [SubscriptionPlan.java:1-45](file://fansilo-server/src/main/java/com/fansilo/server/entity/SubscriptionPlan.java#L1-L45)
- [PayOrder.java:1-42](file://fansilo-server/src/main/java/com/fansilo/server/entity/PayOrder.java#L1-L42)
- [UserSubscription.java:1-43](file://fansilo-server/src/main/java/com/fansilo/server/entity/UserSubscription.java#L1-L43)

**章节来源**
- [SubscriptionController.java:1-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L1-L71)
- [SubscriptionService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java#L1-L31)
- [SubscriptionServiceImpl.java:1-144](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L1-L144)

### 数据库设计与初始化
- 表结构设计：包含用户表、粉碎记录表、订阅表、订单表、套餐配置表
- 索引优化：为常用查询字段建立索引，如 user_id、status、order_no 等
- 初始数据：预置三种会员套餐（月度、季度、年度），包含价格、描述等信息
- 字段规范：统一使用逻辑删除、自动时间戳、合理的字段类型和长度

**章节来源**
- [init.sql:1-115](file://fansilo-server/src/main/resources/sql/init.sql#L1-L115)

## 依赖关系分析
- 控制器依赖服务接口，服务实现依赖对应 Mapper 与实体
- 统一响应体 Result 被所有控制器复用
- 配置项集中在 application.yml，包括服务器端口、上下文路径、数据源与连接池、MyBatis-Plus 行为与日志级别
- 跨域由 CorsConfig 统一配置，允许所有来源与方法
- 应用启动时通过 @MapperScan 自动扫描 Mapper 接口

```mermaid
graph LR
RC["RecordController"] --> RS["RecordService"]
RS --> RSI["RecordServiceImpl"]
RSI --> RM["ShredRecordMapper"]
RSI --> UM["SysUserMapper"]
SC["SubscriptionController"] --> SS["SubscriptionService"]
SS --> SSI["SubscriptionServiceImpl"]
SSI --> PM["SubscriptionPlanMapper"]
SSI --> OM["PayOrderMapper"]
SSI --> SM["UserSubscriptionMapper"]
SSI --> UM
UC["UserController"] --> UM
RC --> RES["Result"]
SC --> RES
UC --> RES
```

**图表来源**
- [RecordController.java:1-97](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L1-L97)
- [RecordService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/RecordService.java#L1-L31)
- [RecordServiceImpl.java:1-103](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L1-L103)
- [SubscriptionController.java:1-71](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L1-L71)
- [SubscriptionService.java:1-31](file://fansilo-server/src/main/java/com/fansilo/server/service/SubscriptionService.java#L1-L31)
- [SubscriptionServiceImpl.java:1-144](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L1-L144)
- [UserController.java:1-116](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L1-L116)
- [Result.java:1-44](file://fansilo-server/src/main/java/com/fansilo/server/common/Result.java#L1-L44)

**章节来源**
- [application.yml:1-52](file://fansilo-server/src/main/resources/application.yml#L1-L52)
- [CorsConfig.java:1-23](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java#L1-L23)
- [FansiloApplication.java:1-14](file://fansilo-server/src/main/java/com/fansilo/server/FansiloApplication.java#L1-L14)

## 性能考量
- 连接池：使用 HikariCP 配置最小空闲、最大连接数、超时与生命周期，合理调优可提升并发稳定性
- 分页查询：记录列表使用 MyBatis-Plus 分页插件，避免全量拉取
- 事务边界：记录新增与订阅下单使用 @Transactional，确保数据一致性
- 日志级别：开发环境开启 SQL 输出便于定位问题，生产建议调整为 info/warn
- 索引优化：数据库表为常用查询字段建立索引，提升查询性能
- 缓存考虑：可考虑对热点数据（如套餐列表）添加缓存层

## 故障排查指南
- 常见错误
  - 记录不存在或无权限删除：删除接口会校验归属权，若记录不存在或不属于当前用户将抛出运行时异常
  - 套餐不存在或已下架：创建订单前校验套餐状态，非法状态将抛出异常
  - 用户不存在：获取或更新用户信息时，若用户不存在返回失败消息
  - 数据库连接失败：检查 application.yml 中的数据库配置和 HikariCP 参数
  - 跨域问题：确认 CorsConfig 配置是否正确，前端域名是否在允许范围内
- 排查建议
  - 查看 application.yml 中的日志级别，确认 com.fansilo.server 包下的 debug 日志
  - 检查数据库连接配置与 HikariCP 参数，确认连接池耗尽或超时
  - 核对跨域配置，确保前端域名与方法在允许范围内
  - 验证数据库表结构是否与实体类一致
  - 检查微信小程序配置是否正确

**章节来源**
- [RecordServiceImpl.java:59-68](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/RecordServiceImpl.java#L59-L68)
- [SubscriptionServiceImpl.java:82-91](file://fansilo-server/src/main/java/com/fansilo/server/service/impl/SubscriptionServiceImpl.java#L82-91)
- [UserController.java:77-91](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L77-L91)
- [application.yml:34-37](file://fansilo-server/src/main/resources/application.yml#L34-L37)
- [CorsConfig.java:14-21](file://fansilo-server/src/main/java/com/fansilo/server/config/CorsConfig.java#L14-L21)

## 结论
API 服务层以清晰的分层结构与统一响应体为基础，提供了用户、记录与订阅三大核心能力。通过 MyBatis-Plus 与 HikariCP 提升了开发与运行效率。数据库设计合理，包含完整的表结构和索引优化。后续可在认证鉴权、支付对接与缓存优化等方面进一步完善，特别是 JWT 认证和微信支付接口的实际集成。

## 附录
- 接口清单（示例）
  - 用户模块
    - POST /api/user/login：微信登录/注册
    - GET /api/user/info：获取用户信息
    - POST /api/user/update：更新用户信息
  - 记录模块
    - POST /api/records/add：添加粉碎记录
    - GET /api/records/list：分页获取记录
    - POST /api/records/delete：删除记录
    - GET /api/records/stats：统计数据
  - 订阅模块
    - GET /api/subscription/check：检查订阅状态
    - GET /api/subscription/getPlans：获取套餐列表
    - POST /api/subscription/createOrder：创建订阅订单
    - POST /api/subscription/cancel：取消订阅

**章节来源**
- [UserController.java:28-114](file://fansilo-server/src/main/java/com/fansilo/server/controller/UserController.java#L28-L114)
- [RecordController.java:25-82](file://fansilo-server/src/main/java/com/fansilo/server/controller/RecordController.java#L25-L82)
- [SubscriptionController.java:25-64](file://fansilo-server/src/main/java/com/fansilo/server/controller/SubscriptionController.java#L25-L64)