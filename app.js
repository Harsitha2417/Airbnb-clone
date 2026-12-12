const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(()=>{console.log("Connected to db");
    })
    .catch((err)=>{console.log(err);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended : true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
//app.use(express.json());
app.use(express.static(path.join(__dirname,"/public")));


app.get("/",(req,res) => {
     res.send("Hi i am root");
    // res.redirect("/listings");
});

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

//Index Route
app.get("/listings",
    wrapAsync(async (req,res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings });
    })
);

//New Route
app.get("/listings/new", (req,res) => {
    res.render("listings/new.ejs");
});
//This is placed before show route because app.js is thinking new is a id 
//as it is written after show route (initially)


//Create Route
app.post("/listings",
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
    res.redirect("/listings");
    })
);

//Show Route - to display each individual details
app.get("/listings/:id",
    wrapAsync(async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listings/show.ejs",{ listing })
    })
);

//Edit Route
app.get("/listings/:id/edit" , 
    wrapAsync(async (req,res) => {
   let {id} =req.params;
   const listing = await Listing.findById(id);
   res.render("listings/edit.ejs",{ listing }); 
})
);

//Update Route
app.put("/listings/:id",
    validateListing, 
    wrapAsync(async (req,res) => {
        //If the listing data is empty 
    if(!req.body.listing){
    throw new ExpressError(400,"Send valid data for listing");
    }
    
   let {id} =req.params;
   await Listing.findByIdAndUpdate(id,{...req.body.listing});
   res.redirect(`/listings/${id}`);
})
);

//Delete Route
app.delete("/listings/:id",
    wrapAsync(async (req,res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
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

//REVIEWS
//Post review Route
app.post("/listings/:id/reviews",validateReview,wrapAsync( async (req,res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    // console.log("New review saved");
    // res.send("New review saved");
    res.redirect(`/listings/${listing._id}`);
}));

//Delete Review route
app.delete("/listings/:id/reviews/:reviewId",
    wrapAsync(async (req,res) => {
        let {id,reviewId} = req.params;

        await Listing.findByIdAndUpdate(id, { $pull : {reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId);

        res.redirect(`/listings/${id}`);
})
);



//If the route is not matched with anything throw error
app.all("/{*splat}",(req,res,next) => {
    next(new ExpressError(404,"Page not found"));
});

//To display a message if an error occurs
app.use((err,req,res,next)=>{
    let {statusCode = 500,message="Something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{err});
    // res.status(statusCode).send(message);
});

// app.listen(8080, () =>{
//     console.log("Server is listening to port 8080");
// })

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`Server is listening to port ${PORT}`);
});
