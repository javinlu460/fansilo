-- =============================================
-- 解压空间 (fansilo) 数据库初始化脚本
-- =============================================

CREATE DATABASE IF NOT EXISTS `fansilo` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `fansilo`;

-- -------------------------------------------
-- 1. 用户表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_user` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '用户ID',
    `openid`        VARCHAR(64)  NOT NULL COMMENT '微信OpenID',
    `union_id`      VARCHAR(64)  DEFAULT NULL COMMENT '微信UnionID',
    `nick_name`     VARCHAR(64)  DEFAULT '游客' COMMENT '昵称',
    `avatar_url`    VARCHAR(512) DEFAULT '' COMMENT '头像URL',
    `phone`         VARCHAR(20)  DEFAULT NULL COMMENT '手机号',
    `first_use_date` DATE         DEFAULT NULL COMMENT '首次使用日期',
    `last_login_time` DATETIME    DEFAULT NULL COMMENT '最后登录时间',
    `status`        TINYINT      DEFAULT 1 COMMENT '状态: 0-禁用 1-正常',
    `deleted`       TINYINT      DEFAULT 0 COMMENT '逻辑删除: 0-未删除 1-已删除',
    `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_openid` (`openid`),
    KEY `idx_union_id` (`union_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- -------------------------------------------
-- 2. 粉碎记录表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS `shred_record` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '记录ID',
    `user_id`       BIGINT       NOT NULL COMMENT '用户ID',
    `stress_text`   TEXT         NOT NULL COMMENT '烦恼内容',
    `emotion`       VARCHAR(32)  DEFAULT NULL COMMENT '情绪标签',
    `wisdom`        TEXT         DEFAULT NULL COMMENT '治愈语录/智慧回复',
    `deleted`       TINYINT      DEFAULT 0 COMMENT '逻辑删除: 0-未删除 1-已删除',
    `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='粉碎记录表';

-- -------------------------------------------
-- 3. 订阅/会员表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS `user_subscription` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '订阅ID',
    `user_id`       BIGINT       NOT NULL COMMENT '用户ID',
    `plan_type`     VARCHAR(32)  NOT NULL COMMENT '套餐类型: monthly-月卡 quarterly-季卡 yearly-年卡',
    `plan_name`     VARCHAR(64)  NOT NULL COMMENT '套餐名称',
    `status`        VARCHAR(32)  DEFAULT 'active' COMMENT '状态: active-生效中 expired-已过期 cancelled-已取消',
    `start_at`      DATETIME     NOT NULL COMMENT '生效开始时间',
    `expire_at`     DATETIME     NOT NULL COMMENT '到期时间',
    `auto_renew`    TINYINT      DEFAULT 1 COMMENT '是否自动续费: 0-否 1-是',
    `order_no`      VARCHAR(64)  DEFAULT NULL COMMENT '关联订单号',
    `deleted`       TINYINT      DEFAULT 0 COMMENT '逻辑删除: 0-未删除 1-已删除',
    `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户订阅表';

-- -------------------------------------------
-- 4. 订单表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS `pay_order` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '订单ID',
    `order_no`      VARCHAR(64)  NOT NULL COMMENT '订单号',
    `user_id`       BIGINT       NOT NULL COMMENT '用户ID',
    `plan_type`     VARCHAR(32)  NOT NULL COMMENT '套餐类型',
    `amount`        INT          NOT NULL COMMENT '支付金额(单位:分)',
    `status`        VARCHAR(32)  DEFAULT 'pending' COMMENT '状态: pending-待支付 paid-已支付 refunded-已退款',
    `pay_time`      DATETIME     DEFAULT NULL COMMENT '支付时间',
    `transaction_id` VARCHAR(64) DEFAULT NULL COMMENT '微信支付交易号',
    `deleted`       TINYINT      DEFAULT 0 COMMENT '逻辑删除: 0-未删除 1-已删除',
    `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_order_no` (`order_no`),
    KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付订单表';

-- -------------------------------------------
-- 5. 套餐配置表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS `subscription_plan` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '套餐ID',
    `plan_type`     VARCHAR(32)  NOT NULL COMMENT '套餐类型: monthly quarterly yearly',
    `plan_name`     VARCHAR(64)  NOT NULL COMMENT '套餐名称',
    `price`         INT          NOT NULL COMMENT '价格(单位:分)',
    `original_price` INT         DEFAULT NULL COMMENT '原价(单位:分)',
    `duration_days` INT          NOT NULL COMMENT '有效天数',
    `description`   VARCHAR(256) DEFAULT NULL COMMENT '套餐描述',
    `sort_order`    INT          DEFAULT 0 COMMENT '排序',
    `status`        TINYINT      DEFAULT 1 COMMENT '状态: 0-下架 1-上架',
    `deleted`       TINYINT      DEFAULT 0 COMMENT '逻辑删除: 0-未删除 1-已删除',
    `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_plan_type` (`plan_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订阅套餐配置表';

-- -------------------------------------------
-- 初始化套餐数据
-- -------------------------------------------
INSERT INTO `subscription_plan` (`plan_type`, `plan_name`, `price`, `original_price`, `duration_days`, `description`, `sort_order`) VALUES
('monthly',  '月度会员',  1980,  2980,  30, '解锁无限粉碎次数、高级治愈语录等专属特权', 1),
('quarterly','季度会员',  4980,  8940,  90, '解锁无限粉碎次数、高级治愈语录等专属特权', 2),
('yearly',   '年度会员', 14980, 35760, 365, '解锁无限粉碎次数、高级治愈语录等专属特权', 3);

