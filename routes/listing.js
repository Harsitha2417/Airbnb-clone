const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema} = require("../schema.js");
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");

//Server side Listing validation
const validateListing = (req,res,next) =>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else{
        next();
    }
};

//Index Route
router.get("/",
    wrapAsync(async (req,res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings });
    })
);

//New Route
router.get("/new",isLoggedIn, (req,res) => {
    // console.log(req.user);
    res.render("listings/new.ejs");
});
//This is placed before show route because app.js is thinking new is a id 
//as it is written after show route (initially)

//Show Route - to display each individual details
router.get("/:id",
    wrapAsync(async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    if(!listing) {
        req.flash("error","Listing does not exist");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{ listing })
    })
);

//Create Route
router.post("/",isLoggedIn,
    validateListing,
    wrapAsync(async(req,res,next)=>{
    // let {title,description,image,price,country,location} =req.body;
    // let  listing = req.body.listing;
    // console.log(listing);
    //If the listing data is empty
        // if(!req.body.listing){
        //     throw new ExpressError(400,"Send valid data for listing");
        // }
    // if(!newListing.title){
    //     throw new ExpressError(400,"Ttile is missing");
    // }
    // if(!newListing.location){
    //     throw new ExpressError(400,"Location is missing");
    // }
    // if(!newListing.description){
    //     throw new ExpressError(400,"Description is missing");
    // }
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    req.flash("success","New listing created!");
    res.redirect("/listings");
    })
);

//Edit
router.get("/:id/edit" , isLoggedIn,
    wrapAsync(async (req,res) => {
   let {id} =req.params;
   const listing = await Listing.findById(id);
   if(!listing) {
        req.flash("error","Listing does not exist");
        return res.redirect("/listings");
    }
   res.render("listings/edit.ejs",{ listing }); 
})
);

//Update Route
router.put("/:id",isLoggedIn,
    validateListing, 
    wrapAsync(async (req,res) => {
        //If the listing data is empty 
    if(!req.body.listing){
    throw new ExpressError(400,"Send valid data for listing");
    }
    
   let {id} =req.params;
   await Listing.findByIdAndUpdate(id,{...req.body.listing});
   req.flash("success","Listing updated successfully");
   res.redirect(`/listings/${id}`);
})
);

//Delete Route
router.delete("/:id",isLoggedIn,
    wrapAsync(async (req,res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted successfully");
    res.redirect("/listings");
})
);



// app.get("/testListing", async (req,res) => {
//     let sampleListing = new Listing ({
//         title : "My New Villa",
//         description : "By the beach",
//         proce : 2000,
//         location : "Calangute,Goa",
//         country : "India",
//     });
//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Successful testing");
// });


module.exports = router;