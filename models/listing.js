const mongoose = require("mongoose");
const review = require("./review");
const Schema = mongoose.Schema;

const listingSchema = new Schema ({
    title : {
        type : String,
        required : true,
    },
    description : String,
    image : {
        type :String,
        default : "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800" ,
        set : (v) => v ==="" 
        ? "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800" 
        : v,
    },
    price: {
    type: Number,
    required: true,
    min: 0
},
    location : String,
    country : String,
    //Schema for reviews
    reviews : [
      {
        type : Schema.Types.ObjectId,
        ref:"Review",
      },  
    ],
    owner: {
        type :Schema.Types.ObjectId,
        ref : "User",
    },
});

//Mongoose middleware for deleting 
listingSchema.post("findOneAndDelete", async(listing) => {
    if(listing) {
        await review.deleteMany({_id: {$in: listing.reviews}});
    }
});

const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;