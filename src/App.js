import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  TextField,
  CircularProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  FormControl,
  Divider,
  Box,
} from "@mui/material";
import {
  Menu as MenuIcon,
  ShoppingCart,
  FilterList,
  Add,
  Close,
  Search,
} from "@mui/icons-material";

function App() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, selectedCategory, searchQuery, priceRange]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("https://fakestoreapi.com/products");
      const data = await res.json();
      setProducts(data);
      setFilteredProducts(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching products:", err);
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("https://fakestoreapi.com/products/categories");
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (priceRange !== "all") {
      filtered = filtered.filter((p) => {
        const price = p.price;
        switch (priceRange) {
          case "under50":
            return price < 50;
          case "50to100":
            return price >= 50 && price <= 100;
          case "100to200":
            return price > 100 && price <= 200;
          case "over200":
            return price > 200;
          default:
            return true;
        }
      });
    }

    setFilteredProducts(filtered);
  };

  const FilterSection = () => (
    <Box p={2} width={250}>
      <Typography variant="h6" gutterBottom>
        Filters
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <FormControl component="fieldset" sx={{ mb: 2 }}>
        <FormLabel>Category</FormLabel>
        <RadioGroup
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <FormControlLabel value="all" control={<Radio />} label="All" />
          {categories.map((c) => (
            <FormControlLabel
              key={c}
              value={c}
              control={<Radio />}
              label={c}
            />
          ))}
        </RadioGroup>
      </FormControl>

      <FormControl component="fieldset">
        <FormLabel>Price Range</FormLabel>
        <RadioGroup
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
        >
          <FormControlLabel value="all" control={<Radio />} label="All" />
          <FormControlLabel value="under50" control={<Radio />} label="Under $50" />
          <FormControlLabel value="50to100" control={<Radio />} label="$50 - $100" />
          <FormControlLabel value="100to200" control={<Radio />} label="$100 - $200" />
          <FormControlLabel value="over200" control={<Radio />} label="Over $200" />
        </RadioGroup>
      </FormControl>
    </Box>
  );

  const ProductCard = ({ product }) => (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardMedia
        component="img"
        image={product.image}
        alt={product.title}
        sx={{ objectFit: "contain", height: 200, p: 2 }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="subtitle2" color="primary">
          {product.category.toUpperCase()}
        </Typography>
        <Typography variant="h6" gutterBottom noWrap>
          {product.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {product.description}
        </Typography>
        <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" color="primary">
            ${product.price}
          </Typography>
          <Button variant="contained" startIcon={<Add />} color="primary">
            Add
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <>
      {/* HEADER */}
      <AppBar position="sticky" color="primary">
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { lg: "none" }, mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            FakeStore
          </Typography>
          <TextField
            size="small"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: "gray" }} />,
            }}
            sx={{
              bgcolor: "white",
              borderRadius: 1,
              mr: 2,
              display: { xs: "none", sm: "block" },
              width: 250,
            }}
          />
          <IconButton color="inherit">
            <ShoppingCart />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* DRAWER FOR MOBILE FILTERS */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { lg: "none" } }}
      >
        <Box display="flex" justifyContent="flex-end" p={1}>
          <IconButton onClick={() => setDrawerOpen(false)}>
            <Close />
          </IconButton>
        </Box>
        <FilterSection />
      </Drawer>

      {/* MAIN CONTENT */}
      <Container sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* SIDEBAR FILTER (Desktop) */}
          <Grid item xs={12} lg={3} sx={{ display: { xs: "none", lg: "block" } }}>
            <FilterSection />
          </Grid>

          {/* PRODUCTS GRID */}
          <Grid item xs={12} lg={9}>
            {loading ? (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
              </Box>
            ) : filteredProducts.length === 0 ? (
              <Typography textAlign="center" color="text.secondary" variant="h6">
                No products found.
              </Typography>
            ) : (
              <Grid container spacing={3}>
                {filteredProducts.map((product) => (
                  <Grid item key={product.id} xs={12} sm={6} md={4}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      </Container>

      {/* FOOTER */}
      <Box bgcolor="#111" color="white" py={4} textAlign="center">
        <Typography variant="body2">
          © 2025 FakeStore. All rights reserved.
        </Typography>
      </Box>
    </>
  );
}

export default App;
