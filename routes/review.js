const express = require("express");
const router = express.Router({ mergeParams : true });
//mergeparams is used to take :id from app.js which is from 
//listings/:id/reviews which is basically reviews id 
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {reviewSchema} = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");


//Server side Review validation
const validateReview = (req,res,next) =>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else{
        next();
    }
};

//REVIEWS
//Post review Route
router.post("/",validateReview,wrapAsync( async (req,res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success","Review createdsuccessfully");
    // console.log("New review saved");
    // res.send("New review saved");
    res.redirect(`/listings/${listing._id}`);
}));

//Delete Review route
router.delete("/:reviewId",
    wrapAsync(async (req,res) => {
        let {id,reviewId} = req.params;

        await Listing.findByIdAndUpdate(id, { $pull : {reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId);
        req.flash("success","Review deleted successfully");
        res.redirect(`/listings/${id}`);
})
);

module.exports = router;
