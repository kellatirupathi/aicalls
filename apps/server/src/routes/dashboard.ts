// ===========================================
// Dashboard Routes
// ===========================================

import express from 'express';
import { authenticate } from '../middleware/auth';
import { ERROR_CODES, HTTP_STATUS } from '@voice-screening/shared';
import logger from '../utils/logger';
import Call from '../db/models/Call';
import Campaign from '../db/models/Campaign';
import Batch from '../db/models/Batch';
import Agent from '../db/models/Agent';

const router = express.Router();

// Apply authentication middleware
router.use(authenticate);

// ===========================================
// Overview Endpoint
// ===========================================

router.get('/overview', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    const { organizationId } = req.user;

    // Get call statistics
    const [
      totalCalls,
      completedCalls,
      avgDuration,
      callsThisWeek,
      activeCampaigns,
      pendingBatches,
      recentCalls,
      statusBreakdown,
    ] = await Promise.all([
      // Total calls
      Call.countDocuments({ organizationId }),
      
      // Completed calls
      Call.countDocuments({ organizationId, status: 'completed' }),
      
      // Average duration
      Call.aggregate([
        { $match: { organizationId, durationSeconds: { $exists: true, $ne: null } } },
        { $group: { _id: null, avgDuration: { $avg: '$durationSeconds' } } },
      ]),
      
      // Calls this week
      Call.countDocuments({
        organizationId,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
      
      // Active campaigns
      Campaign.countDocuments({ organizationId, status: { $in: ['running', 'scheduled'] } }),
      
      // Pending batches
      Batch.countDocuments({ organizationId, status: { $in: ['queued', 'processing'] } }),
      
      // Recent calls
      Call.find({ organizationId })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('agentId', 'name')
        .populate('campaignId', 'name')
        .populate('batchId', 'name')
        .populate('studentId', 'name phone'),
      
      // Status breakdown
      Call.aggregate([
        { $match: { organizationId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    // Calculate completion rate
    const completionRate = totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0;

    // Calculate average duration
    const avgDurationSeconds = avgDuration[0]?.avgDuration || 0;

    // Format recent calls
    const formattedRecentCalls = recentCalls.map((call: any) => ({
      id: call._id,
      studentName: call.studentId?.name || 'Unknown',
      phone: call.studentId?.phone || call.toNumber || 'Unknown',
      campaignName: call.campaignId?.name,
      batchName: call.batchId?.name,
      agentName: call.agentId?.name || 'Unknown',
      durationSeconds: call.durationSeconds,
      status: call.status,
      startedAt: call.startedAt,
    }));

    // Format status breakdown
    const formattedStatusBreakdown = statusBreakdown.map((item: any) => ({
      status: item._id,
      count: item.count,
      percentage: Math.round((item.count / totalCalls) * 100),
    }));

    res.json({
      success: true,
      data: {
        totalCalls,
        completionRate,
        avgDuration: Math.round(avgDurationSeconds),
        callsThisWeek,
        activeCampaigns,
        pendingBatches,
        recentCalls: formattedRecentCalls,
        statusBreakdown: formattedStatusBreakdown,
      },
    });
  } catch (error) {
    logger.error('Failed to get dashboard overview:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Failed to get dashboard overview',
      },
    });
  }
});

// ===========================================
// Call Volume Endpoint
// ===========================================

router.get('/call-volume', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    const { organizationId } = req.user;
    const { days = 30 } = req.query;

    // Get daily call volume
    const callVolume = await Call.aggregate([
      {
        $match: {
          organizationId,
          createdAt: { $gte: new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const formattedCallVolume = callVolume.map((item: any) => ({
      date: item._id,
      count: item.count,
    }));

    res.json({
      success: true,
      data: formattedCallVolume,
    });
  } catch (error) {
    logger.error('Failed to get call volume:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Failed to get call volume',
      },
    });
  }
});

// ===========================================
// Status Breakdown Endpoint
// ===========================================

router.get('/status-breakdown', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    const { organizationId } = req.user;

    // Get status breakdown
    const statusBreakdown = await Call.aggregate([
      { $match: { organizationId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const totalCalls = await Call.countDocuments({ organizationId });

    const formattedStatusBreakdown = statusBreakdown.map((item: any) => ({
      status: item._id,
      count: item.count,
      percentage: Math.round((item.count / totalCalls) * 100),
    }));

    res.json({
      success: true,
      data: formattedStatusBreakdown,
    });
  } catch (error) {
    logger.error('Failed to get status breakdown:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Failed to get status breakdown',
      },
    });
  }
});

// ===========================================
// Recent Calls Endpoint
// ===========================================

router.get('/recent-calls', async (req, res) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    const { organizationId } = req.user;
    const { limit = 20 } = req.query;

    // Get recent calls
    const recentCalls = await Call.find({ organizationId })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('agentId', 'name')
      .populate('campaignId', 'name')
      .populate('batchId', 'name')
      .populate('studentId', 'name phone');

    const formattedRecentCalls = recentCalls.map((call: any) => ({
      id: call._id,
      studentName: call.studentId?.name || 'Unknown',
      phone: call.studentId?.phone || call.toNumber || 'Unknown',
      campaignName: call.campaignId?.name,
      batchName: call.batchId?.name,
      agentName: call.agentId?.name || 'Unknown',
      durationSeconds: call.durationSeconds,
      status: call.status,
      startedAt: call.startedAt,
    }));

    res.json({
      success: true,
      data: formattedRecentCalls,
    });
  } catch (error) {
    logger.error('Failed to get recent calls:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Failed to get recent calls',
      },
    });
  }
});

// ===========================================
// Export Router
// ===========================================

export default router;
