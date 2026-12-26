const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

//Restructuring using ecpress router
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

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

const sessionOptions = {
    secret : "mysupersecretcode",
    resave : false,
    saveUninitialized : true,
    cookie : {
        expires : Date.now() + 7*24*60*60*1000,//Expires 1 week later from now
        maxAge : 7*24*60*60*1000,
        httpOnly : true,///To prevent form cross-scripting errors
    }
}

app.get("/",(req,res) => {
     res.send("Hi i am root");
    // res.redirect("/listings");
})

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());//Middleware that initializes the passport
app.use(passport.session());
// use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
    res.locals.error = req.flash("error");
    res.locals.success = req.flash("success");
    res.locals.currUser = req.user;
    next();
});//Middleware

// app.get("/demouser",async(req,res) => {
//     let fakeUser =new User({
//         email : "student@gmail.com",
//         username : "Harsi",
//     })
//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });

app.use("/listings" , listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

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
