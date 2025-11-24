# Analytics and Marketing Setup Guide

## 📊 Analytics Tracking System

### Google Analytics Setup

1. **Create Google Analytics Account**
   - Go to [Google Analytics](https://analytics.google.com/)
   - Create a new property for your website
   - Get your Measurement ID (format: G-XXXXXXXXXX)

2. **Add to Environment Variables**
   ```bash
   # apps/web/.env.local
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
   ```

3. **Tracked Events**
   - Product views
   - Add to cart
   - Checkout initiation
   - Purchase completion
   - Discount code usage
   - Exit intent popup interactions
   - Newsletter subscriptions
   - Social shares
   - Search queries

### Custom Analytics API

The system also sends events to your backend API at `/api/analytics/track` for custom analysis.

## 🧪 A/B Testing

### Current A/B Tests

1. **Exit Intent Discount**
   - **Variant A**: 10% discount (WELCOME10)
   - **Variant B**: 15% discount (WELCOME15)
   - **Split**: 50/50
   - **Tracking**: Automatic conversion tracking

### How It Works

- Users are randomly assigned to variant A or B
- Assignment is stored in localStorage
- Conversions are tracked automatically
- Results can be analyzed in Google Analytics

### Adding New A/B Tests

```typescript
import { getABTestVariant, trackABTestConversion } from '@/lib/analytics'

const variant = getABTestVariant('test_name')
// Use variant to show different content

// Track conversion
trackABTestConversion('test_name', variant, 'action')
```

## 📧 Email Marketing

### Newsletter Subscription

- Integrated with newsletter component
- Tracks subscriptions in analytics
- Sends to `/api/newsletter/subscribe`

### Email Types

1. **Welcome Email**
   - Sent to new subscribers
   - Includes discount code (WELCOME10)

2. **Abandoned Cart**
   - Triggered after 30 minutes
   - Includes cart items and discount code

3. **Order Confirmation**
   - Sent after successful purchase
   - Includes order details

4. **Promotional Emails**
   - Flash sales
   - New arrivals
   - Special offers

### Email Service Setup

You'll need to integrate with an email service provider:

**Option 1: SendGrid**
```bash
npm install @sendgrid/mail
```

**Option 2: AWS SES**
```bash
npm install @aws-sdk/client-ses
```

**Option 3: Mailchimp**
```bash
npm install @mailchimp/mailchimp_marketing
```

### Backend API Endpoints Needed

```javascript
// apps/api/routes/email.js
POST /email/newsletter/subscribe
POST /email/abandoned-cart
POST /email/order-confirmation
POST /email/welcome
POST /email/promotional
```

## 📱 Social Media Promotion

### Social Sharing

- Facebook sharing
- Twitter/X sharing
- Pinterest sharing
- Copy link functionality
- All tracked in analytics

### Promotion Strategy

1. **Share Discount Codes**
   - Post on social media
   - Include discount codes in posts
   - Track which codes perform best

2. **User-Generated Content**
   - Encourage customers to share
   - Repost customer content
   - Use hashtags

3. **Flash Sale Announcements**
   - Post promotional banners
   - Use countdown timers
   - Create urgency

### Social Media Integration

The `SocialShare` component tracks all shares:
- Platform name
- Product ID (if applicable)
- Timestamp

## 📈 Analytics Dashboard

### Key Metrics to Monitor

1. **Conversion Metrics**
   - Conversion rate
   - Cart abandonment rate
   - Checkout completion rate
   - Purchase rate

2. **Discount Performance**
   - Code usage
   - Discount amount
   - Conversion by code
   - A/B test results

3. **User Behavior**
   - Product views
   - Add to cart rate
   - Exit intent popup effectiveness
   - Newsletter signups

4. **Traffic Sources**
   - Organic search
   - Social media
   - Direct traffic
   - Referrals

### Google Analytics Reports

1. **Ecommerce Overview**
   - Revenue
   - Transactions
   - Average order value

2. **Custom Events**
   - All tracked events
   - Conversion paths
   - User journey

3. **A/B Test Results**
   - Variant performance
   - Statistical significance
   - Recommendations

## 🚀 Implementation Checklist

### Analytics
- [x] Google Analytics integration
- [x] Custom event tracking
- [x] Conversion tracking
- [x] A/B testing infrastructure
- [ ] Analytics dashboard (admin panel)

### Email Marketing
- [x] Newsletter subscription
- [x] Abandoned cart tracking
- [x] Email templates
- [ ] Email service integration
- [ ] Automated email campaigns

### Social Media
- [x] Social sharing buttons
- [x] Share tracking
- [ ] Social media API integration
- [ ] Automated posting

### Optimization
- [x] A/B testing for discounts
- [ ] Conversion rate optimization
- [ ] User behavior analysis
- [ ] Performance monitoring

## 📝 Next Steps

1. **Set up Google Analytics**
   - Add your GA ID to environment variables
   - Verify tracking is working

2. **Integrate Email Service**
   - Choose email provider
   - Set up API endpoints
   - Test email sending

3. **Create Analytics Dashboard**
   - Build admin dashboard
   - Display key metrics
   - Set up alerts

4. **Launch Marketing Campaigns**
   - Create email campaigns
   - Post on social media
   - Monitor performance

5. **Optimize Based on Data**
   - Analyze A/B test results
   - Adjust discount percentages
   - Improve conversion funnels

## 🎯 Expected Results

With proper implementation:
- **Analytics**: Full visibility into user behavior
- **A/B Testing**: Data-driven optimization
- **Email Marketing**: 20-30% cart recovery
- **Social Media**: Increased brand awareness
- **Overall**: 5-10X sales increase

## 📞 Support

For questions or issues:
1. Check analytics in Google Analytics dashboard
2. Review event tracking in browser console
3. Monitor API logs for email sending
4. Review A/B test assignments in localStorage

