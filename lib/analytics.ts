// Analytics utilities for tracking user behavior and system metrics
export interface AnalyticsEvent {
  event: string
  userId?: string
  properties: Record<string, any>
  timestamp: Date
}

export interface SystemMetrics {
  dailyUploads: number
  dailyApprovals: number
  dailyRejections: number
  averageReviewTime: number // in hours
  topTags: Array<{ tag: string; count: number }>
  userActivity: Array<{ date: string; uploads: number; views: number }>
}

export class Analytics {
  private static instance: Analytics
  private events: AnalyticsEvent[] = []

  static getInstance(): Analytics {
    if (!Analytics.instance) {
      Analytics.instance = new Analytics()
    }
    return Analytics.instance
  }

  track(event: string, userId?: string, properties: Record<string, any> = {}) {
    const analyticsEvent: AnalyticsEvent = {
      event,
      userId,
      properties,
      timestamp: new Date(),
    }

    this.events.push(analyticsEvent)

    // In production, send to analytics service (Google Analytics, Mixpanel, etc.)
    console.log("[Analytics]", analyticsEvent)
  }

  async getSystemMetrics(days = 30): Promise<SystemMetrics> {
    // In production, this would query your analytics database
    // For now, return mock data
    return {
      dailyUploads: Math.floor(Math.random() * 50) + 10,
      dailyApprovals: Math.floor(Math.random() * 40) + 5,
      dailyRejections: Math.floor(Math.random() * 10) + 1,
      averageReviewTime: Math.random() * 24 + 1,
      topTags: [
        { tag: "digital-art", count: 45 },
        { tag: "painting", count: 38 },
        { tag: "photography", count: 32 },
        { tag: "sculpture", count: 28 },
        { tag: "mixed-media", count: 22 },
      ],
      userActivity: Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        uploads: Math.floor(Math.random() * 20),
        views: Math.floor(Math.random() * 200) + 50,
      })).reverse(),
    }
  }
}

// Export singleton instance
export const analytics = Analytics.getInstance()
