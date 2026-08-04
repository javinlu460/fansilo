# 解压空间 (fansilo) - 后端服务

基于 Spring Boot 3.2.5 + MyBatis-Plus 3.5.6 + MySQL 的后端服务。

## 技术栈

- **Spring Boot 3.2.5** - 基础框架
- **MyBatis-Plus 3.5.6** - ORM 框架
- **MySQL 8.x** - 数据库
- **Hutool 5.8.26** - 工具类库
- **Lombok** - 简化代码

## 快速开始

### 1. 初始化数据库

```bash
mysql -u root -p < src/main/resources/sql/init.sql
```

### 2. 修改数据库配置

编辑 `src/main/resources/application.yml`，修改数据库连接信息：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/fansilo
    username: root
    password: your_password
```

### 3. 启动服务

```bash
mvn spring-boot:run
```

服务启动后访问：http://localhost:8080/api

## API 接口文档

### 用户接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/user/login` | POST | 微信登录/注册 |
| `/api/user/info` | GET | 获取用户信息 |
| `/api/user/update` | POST | 更新用户信息 |

### 记录接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/records/add` | POST | 添加粉碎记录 |
| `/api/records/list` | GET | 获取记录列表 |
| `/api/records/delete` | POST | 删除记录 |
| `/api/records/stats` | GET | 获取统计数据 |

### 订阅接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/subscription/check` | GET | 检查订阅状态 |
| `/api/subscription/getPlans` | GET | 获取套餐列表 |
| `/api/subscription/createOrder` | POST | 创建订阅订单 |
| `/api/subscription/cancel` | POST | 取消订阅 |

## 数据库表结构

- **sys_user** - 用户表
- **shred_record** - 粉碎记录表
- **user_subscription** - 用户订阅表
- **pay_order** - 支付订单表
- **subscription_plan** - 订阅套餐配置表

## 项目结构

```
fansilo-server/
├── src/main/java/com/fansilo/server/
│   ├── FansiloApplication.java      # 启动类
│   ├── common/                       # 通用类
│   │   ── Result.java              # 统一响应封装
│   ├── config/                       # 配置类
│   │   ├── CorsConfig.java          # 跨域配置
│   │   ├── MyMetaObjectHandler.java # 自动填充配置
│   │   └── MybatisPlusConfig.java   # MyBatis-Plus 配置
│   ├── entity/                       # 实体类
│   │   ├── SysUser.java
│   │   ├── ShredRecord.java
│   │   ├── UserSubscription.java
│   │   ├── PayOrder.java
│   │   └── SubscriptionPlan.java
│   ├── mapper/                       # Mapper 接口
│   ├── service/                      # Service 接口
│   │   └── impl/                    # Service 实现
│   └── controller/                   # Controller 控制器
└── src/main/resources/
    ├── application.yml               # 应用配置
    ── sql/
        └── init.sql                  # 数据库初始化脚本
```

## 注意事项

1. **用户认证**：当前版本使用简化的用户ID获取方式，实际项目中应集成 JWT 或微信登录态
2. **微信支付**：订阅订单创建接口已预留微信支付参数位置，需要接入微信支付 API
3. **逻辑删除**：所有表都支持逻辑删除，通过 `deleted` 字段标识

## 开发环境要求

- JDK 17+
- Maven 3.6+
- MySQL 8.0+
