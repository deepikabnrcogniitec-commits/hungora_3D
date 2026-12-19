const mongoose = require('mongoose');

/** A restaurant's "Become a partner" application or "Book a demo" request from the landing site. The team follows up and onboards it. */
const partnerApplicationSchema = new mongoose.Schema(
  {
    restaurantName: { type: String, required: true, trim: true, maxlength: 120 },
    ownerName:      { type: String, required: true, trim: true, maxlength: 80 },
    phone:          { type: String, required: true, trim: true, maxlength: 20 },
    email:          { type: String, trim: true, lowercase: true, maxlength: 120 },
    // Demo requests from the Business page give a city instead of a full address.
    address:        { type: String, required() { return this.source !== 'demo-request'; }, trim: true, maxlength: 300 },
    restaurantType: { type: String, enum: ['veg', 'non-veg', 'both'] },
    outlets:        { type: Number, min: 1, max: 1000 },
    additionalInfo: { type: String, trim: true, maxlength: 1000 },
    // Where the lead came from: the "Become a partner" form or the Business page "Book a demo" form.
    source:         { type: String, enum: ['partner-form', 'demo-request'], default: 'partner-form' },
    city:           { type: String, trim: true, maxlength: 80 },
    outletsRange:   { type: String, enum: ['1', '2-5', '6+'] },
    notes:          { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['new', 'contacted', 'onboarded', 'rejected'],
      default: 'new',
    },
  },
  { timestamps: true }
);

partnerApplicationSchema.index({ status: 1, createdAt: -1 });
partnerApplicationSchema.index({ source: 1, createdAt: -1 });

module.exports = mongoose.model('PartnerApplication', partnerApplicationSchema);
