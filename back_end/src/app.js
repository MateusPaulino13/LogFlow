const express = require("express");
const session = require("express-session");
const config = require("./config");
const routes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middleware/error");

const app = express();

app.set("view engine", "ejs");
app.set("views", config.paths.views);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" },
  }),
);

app.use((req, res, next) => {
  res.locals.appName = config.appName;
  next();
});
app.use(express.static(config.paths.public));
app.use(routes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
