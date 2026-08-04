package com.fansilo.server.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fansilo.server.entity.ShredRecord;
import com.fansilo.server.entity.SysUser;
import com.fansilo.server.mapper.ShredRecordMapper;
import com.fansilo.server.mapper.SysUserMapper;
import com.fansilo.server.service.RecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RecordServiceImpl extends ServiceImpl<ShredRecordMapper, ShredRecord> implements RecordService {

    private final SysUserMapper sysUserMapper;

    @Override
    @Transactional
    public Long addRecord(Long userId, String stressText, String emotion, String wisdom) {
        // 更新用户首次使用日期
        SysUser user = sysUserMapper.selectById(userId);
        if (user != null && user.getFirstUseDate() == null) {
            user.setFirstUseDate(LocalDate.now());
            sysUserMapper.updateById(user);
        }

        // 保存记录
        ShredRecord record = new ShredRecord();
        record.setUserId(userId);
        record.setStressText(stressText);
        record.setEmotion(emotion);
        record.setWisdom(wisdom);
        baseMapper.insert(record);

        return record.getId();
    }

    @Override
    public Page<ShredRecord> getRecords(Long userId, int page, int pageSize) {
        Page<ShredRecord> pageParam = new Page<>(page, pageSize);
        LambdaQueryWrapper<ShredRecord> wrapper = new LambdaQueryWrapper<ShredRecord>()
                .eq(ShredRecord::getUserId, userId)
                .orderByDesc(ShredRecord::getCreateTime);
        return baseMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public void deleteRecord(Long userId, Long recordId) {
        LambdaQueryWrapper<ShredRecord> wrapper = new LambdaQueryWrapper<ShredRecord>()
                .eq(ShredRecord::getId, recordId)
                .eq(ShredRecord::getUserId, userId);
        ShredRecord record = baseMapper.selectOne(wrapper);
        if (record == null) {
            throw new RuntimeException("记录不存在或无权限删除");
        }
        baseMapper.deleteById(recordId);
    }

    @Override
    public Map<String, Object> getStats(Long userId) {
        Map<String, Object> stats = new HashMap<>();

        // 总粉碎次数
        LambdaQueryWrapper<ShredRecord> countWrapper = new LambdaQueryWrapper<ShredRecord>()
                .eq(ShredRecord::getUserId, userId);
        long totalShredded = baseMapper.selectCount(countWrapper);
        stats.put("totalShredded", totalShredded);

        // 使用天数
        SysUser user = sysUserMapper.selectById(userId);
        int daysUsed = 0;
        if (user != null && user.getFirstUseDate() != null) {
            daysUsed = (int) ChronoUnit.DAYS.between(user.getFirstUseDate(), LocalDate.now()) + 1;
        }
        stats.put("daysUsed", daysUsed);

        // 解压次数（等于粉碎次数）
        stats.put("totalRelief", totalShredded);

        // 今日粉碎次数
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<ShredRecord> todayWrapper = new LambdaQueryWrapper<ShredRecord>()
                .eq(ShredRecord::getUserId, userId)
                .ge(ShredRecord::getCreateTime, today.atStartOfDay())
                .lt(ShredRecord::getCreateTime, today.plusDays(1).atStartOfDay());
        long todayCount = baseMapper.selectCount(todayWrapper);
        stats.put("todayCount", todayCount);

        return stats;
    }
}
