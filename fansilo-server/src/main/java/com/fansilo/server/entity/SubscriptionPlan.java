package com.fansilo.server.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 订阅套餐配置实体
 */
@Data
@TableName("subscription_plan")
public class SubscriptionPlan {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String planType;

    private String planName;

    /** 价格(单位:分) */
    private Integer price;

    /** 原价(单位:分) */
    private Integer originalPrice;

    private Integer durationDays;

    private String description;

    private Integer sortOrder;

    private Integer status;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
