package com.fansilo.server.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 粉碎记录实体
 */
@Data
@TableName("shred_record")
public class ShredRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String stressText;

    private String emotion;

    private String wisdom;

    @TableLogic
    private Integer deleted;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
