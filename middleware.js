module.exports.isLoggedIn = (req,res,next) => {
    console.log(req.user);
    if(!req.isAuthenticated()){
        req.flash("error","You must be logged in to create listing");
        return res.redirect("/login");
    }
    next();
}

//req.isAuthenticated means it checks if user is logged in or not
