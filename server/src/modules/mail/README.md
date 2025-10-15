# 📧 Mail Module Documentation

Professional email module for FoodShare Network with Handlebars templating and responsive HTML emails.

## 🎨 Features

- ✅ **Professional HTML Email Templates** with FoodShare branding (Black & Green theme)
- ✅ **Handlebars Template Engine** with layout system
- ✅ **Responsive Design** - looks great on all devices
- ✅ **7 Pre-built Email Types**
- ✅ **Nodemailer Integration** with Gmail SMTP
- ✅ **Error Handling & Logging**
- ✅ **Template Rendering** with context variables
- ✅ **Test Endpoint** for configuration verification

## 📁 Structure

```
mail/
├── dto/
│   └── send-email.dto.ts         # Data transfer objects
├── interfaces/
│   └── mail.interface.ts         # TypeScript interfaces
├── templates/
│   ├── layouts/
│   │   └── main.hbs              # Main email layout
│   └── emails/
│       ├── welcome.hbs           # Welcome email
│       ├── password-reset.hbs    # Password reset
│       ├── donation-created.hbs  # Donation confirmation
│       ├── donation-claimed.hbs  # Claim notification
│       ├── pickup-reminder.hbs   # Pickup reminder
│       ├── weekly-summary.hbs    # Weekly report
│       └── achievement-unlocked.hbs # Achievement email
├── mail.service.ts               # Core mail service
├── mail.controller.ts            # REST endpoints
├── mail.module.ts                # NestJS module
└── README.md                     # This file
```

## 🚀 Usage

### 1. Configuration

Add to `.env`:

```env
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
FRONTEND_URL=http://localhost:3000
```

**Note:** Gmail App Password is required (not your regular password):
1. Enable 2-Step Verification
2. Go to https://myaccount.google.com/apppasswords
3. Generate app password for "Mail"

### 2. Test Email Configuration

```bash
curl http://localhost:5500/api/v1/mail/test
```

Response:
```json
{
  "status": "ok",
  "message": "Email service is configured correctly"
}
```

### 3. Send Welcome Email

```typescript
import { MailService } from './modules/mail/mail.service';

// In your service
constructor(private mailService: MailService) {}

await this.mailService.sendWelcomeEmail(
  'user@example.com',
  'John',
  'verification-token-123'
);
```

### 4. Send Password Reset

```typescript
await this.mailService.sendPasswordResetEmail(
  'user@example.com',
  'John',
  'reset-token-456'
);
```

### 5. Send Donation Created Email

```typescript
await this.mailService.sendDonationCreatedEmail(
  'donor@example.com',
  'Sarah',
  {
    id: 'donation-123',
    title: 'Fresh Vegetables',
    category: 'FRUITS_VEGETABLES',
    quantity: 5,
    unit: 'kg',
    availableUntil: new Date(),
    address: { street: '123 Main St' },
  }
);
```

### 6. Send Donation Claimed Email

```typescript
await this.mailService.sendDonationClaimedEmail(
  'donor@example.com',
  'Sarah',
  'John',
  donation,
  claim
);
```

### 7. Send Pickup Reminder

```typescript
await this.mailService.sendPickupReminderEmail(
  'recipient@example.com',
  'John',
  donation,
  claim,
  'Sarah'
);
```

### 8. Send Weekly Summary

```typescript
await this.mailService.sendWeeklySummaryEmail(
  'user@example.com',
  'John',
  {
    weekStart: '2025-10-08',
    weekEnd: '2025-10-15',
    donationsPosted: 5,
    donationsClaimed: 3,
    peopleHelped: 12,
    carbonSaved: 25.5,
    foodWastePrevented: 15,
    moneySaved: 75,
    achievements: ['First donation', 'Community helper'],
    newBadges: ['Donation Master'],
    topCategory: 'Vegetables',
    peakTime: 'Weekends',
    communityRank: 15,
  }
);
```

### 9. Send Achievement Unlocked

```typescript
await this.mailService.sendAchievementUnlockedEmail(
  'user@example.com',
  'John',
  {
    id: 'ach-123',
    name: 'Generous Donor',
    description: '10 donations completed',
    icon: '🏆',
    points: 100,
    badge: 'Gold Badge',
    userTotalPoints: 500,
    userAchievementsCount: 8,
    totalAchievements: 20,
    userRank: 15,
    nextAchievement: 'Master Donor',
    progressPercentage: 75,
  }
);
```

## 🎨 Email Types

### EmailType Enum

```typescript
enum EmailType {
  // Authentication
  WELCOME = 'welcome',
  EMAIL_VERIFICATION = 'email-verification',
  PASSWORD_RESET = 'password-reset',
  PASSWORD_CHANGED = 'password-changed',
  
  // Donations
  DONATION_CREATED = 'donation-created',
  DONATION_CLAIMED = 'donation-claimed',
  DONATION_EXPIRED = 'donation-expired',
  DONATION_CANCELLED = 'donation-cancelled',
  
  // Claims
  CLAIM_CONFIRMED = 'claim-confirmed',
  CLAIM_REJECTED = 'claim-rejected',
  CLAIM_COMPLETED = 'claim-completed',
  
  // Pickup
  PICKUP_SCHEDULED = 'pickup-scheduled',
  PICKUP_REMINDER = 'pickup-reminder',
  PICKUP_COMPLETED = 'pickup-completed',
  
  // Ratings & Reviews
  RATING_REQUEST = 'rating-request',
  RATING_RECEIVED = 'rating-received',
  
  // System
  SYSTEM_NOTIFICATION = 'system-notification',
  ACCOUNT_SUSPENDED = 'account-suspended',
  ACCOUNT_DELETED = 'account-deleted',
  
  // Reports
  WEEKLY_SUMMARY = 'weekly-summary',
  MONTHLY_IMPACT = 'monthly-impact',
  ACHIEVEMENT_UNLOCKED = 'achievement-unlocked',
}
```

## 🎨 Template Customization

### Color Scheme

The email templates use FoodShare's black and green theme:

```css
Primary Green: #10b981
Dark Green: #059669
Black Background: #111827
Dark Gray: #1f2937
Light Gray: #9ca3af
```

### Modifying Templates

1. **Edit Template:** Modify `.hbs` files in `templates/emails/`
2. **Edit Layout:** Modify `templates/layouts/main.hbs`
3. **Reload:** Service auto-loads templates on startup

### Available Handlebars Helpers

```handlebars
<!-- Conditionals -->
{{#if variable}}...{{/if}}

<!-- Loops -->
{{#each array}}{{this}}{{/each}}

<!-- Variables -->
{{firstName}}
{{donationTitle}}
```

### CSS Classes Available

- `.btn` - Primary green button
- `.btn-secondary` - Dark secondary button
- `.info-box` - Light green info box
- `.success-box` - Green success box
- `.warning-box` - Yellow warning box
- `.dark-box` - Black box with green accent
- `.stat-card` - Metric display card
- `.highlight` - Yellow highlight

## 🔒 Security

- ✅ Uses Gmail App Passwords (not regular passwords)
- ✅ SMTP over SSL/TLS
- ✅ Environment variable configuration
- ✅ Error logging without exposing sensitive data
- ✅ Input validation with DTOs

## 🧪 Testing

### Test Email Configuration

```bash
curl http://localhost:5500/api/v1/mail/test
```

### Send Test Email (Requires Auth)

```bash
curl -X POST http://localhost:5500/api/v1/mail/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@example.com",
    "subject": "Test Email",
    "template": "welcome",
    "context": {
      "firstName": "Test User",
      "verificationUrl": "http://localhost:3000/verify"
    }
  }'
```

## 📊 Monitoring

The mail service includes comprehensive logging:

```typescript
// Success
✅ Email sent successfully: <message-id>

// Errors
❌ Failed to send email: [error details]

// Configuration
⚠️  Email credentials not configured
✅ Email transporter initialized successfully
✅ Loaded 7 email templates
```

## 🚨 Troubleshooting

### Issue: "Email service connection failed"

**Solutions:**
1. Verify `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env`
2. Use App Password, not regular Gmail password
3. Enable 2-Step Verification first
4. Check Gmail account settings allow less secure apps

### Issue: "Template not found"

**Solutions:**
1. Check template file exists in `templates/emails/`
2. Verify template name matches EmailType enum
3. Restart application to reload templates

### Issue: "Email sent but not received"

**Solutions:**
1. Check spam folder
2. Verify recipient email is correct
3. Check Gmail sending limits (500/day for free)
4. Review Gmail account activity

## 🔄 Integration with Other Modules

### Auth Module

```typescript
// auth.service.ts
constructor(private mailService: MailService) {}

async register(registerDto: RegisterDto) {
  const user = await this.createUser(registerDto);
  
  await this.mailService.sendWelcomeEmail(
    user.email,
    user.profile.firstName,
    user.verificationToken
  );
}
```

### Donations Module

```typescript
// donations.service.ts
async createDonation(donorId: string, data: CreateDonationDto) {
  const donation = await this.prisma.donation.create({ data });
  const donor = await this.prisma.user.findUnique({ where: { id: donorId }});
  
  await this.mailService.sendDonationCreatedEmail(
    donor.email,
    donor.profile.firstName,
    donation
  );
}
```

### Claims Module

```typescript
// claims.service.ts
async createClaim(claimData: CreateClaimDto) {
  const claim = await this.prisma.claim.create({ data: claimData });
  
  await this.mailService.sendDonationClaimedEmail(
    donor.email,
    donor.profile.firstName,
    claimant.profile.firstName,
    donation,
    claim
  );
}
```

## 📈 Future Enhancements

- [ ] Email queue system (Bull/BullMQ)
- [ ] Email scheduling
- [ ] Email analytics/tracking
- [ ] A/B testing for email content
- [ ] Multi-language support
- [ ] SMS integration
- [ ] Push notification integration
- [ ] Email preview in browser
- [ ] Template editor UI

## 🤝 Contributing

When adding new email templates:

1. Create `.hbs` file in `templates/emails/`
2. Add entry to `EmailType` enum
3. Add method to `MailService`
4. Update this README
5. Test thoroughly

---

**Built with ❤️ for FoodShare Network**

