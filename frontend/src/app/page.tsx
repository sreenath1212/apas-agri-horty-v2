'use client'; // This component will now be a Client Component due to hooks

// frontend/src/app/page.tsx
// frontend/src/app/page.tsx


import { fetchProducts } from '../lib/api';
import Link from 'next/link';
import { useUser } from '../context/UserContext'; // Import useUser hook
import { useRouter } from 'next/navigation'; // Import useRouter for redirection
import React from 'react'; // ✅ Required


interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock_quantity: number;
  image_urls: string[];
  date_added: string;
}

export default function Home() { // Make this a client component
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = React.useState(true);
  const [errorProducts, setErrorProducts] = React.useState<string | null>(null);

  const { user, isLoggedIn, logout, loading: userLoading } = useUser(); // Get user state from context
  const router = useRouter();

  React.useEffect(() => {
    const getProducts = async () => {
      try {
        setLoadingProducts(true);
        const data = await fetchProducts();
        setProducts(data);
      } catch (err: any) {
        setErrorProducts('Failed to load products. Please try again later.');
        console.error(err);
      } finally {
        setLoadingProducts(false);
      }
    };
    getProducts();
  }, []); // Fetch products once on component mount

  const handleLogout = () => {
    logout(); // Call logout from context
    router.push('/login'); // Redirect to login page after logout
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <header className="bg-white shadow-md p-6 rounded-lg mb-8 text-center">
        <h1 className="text-4xl font-bold text-green-700">Welcome to Apas Agri-Horty!</h1>
        <p className="text-lg text-gray-600 mt-2">Your one-stop shop for agricultural needs.</p>

        <nav className="mt-4 flex justify-center space-x-4">
          {userLoading ? (
            <span>Loading user...</span>
          ) : isLoggedIn ? (
            <>
              <span className="text-gray-700">Welcome, {user?.name || user?.email}!</span>
              <Link href="/profile" className="text-green-600 hover:text-green-800 font-medium">
                Profile
              </Link>
              <button onClick={handleLogout} className="text-red-600 hover:text-red-800 font-medium bg-transparent border-none cursor-pointer p-0">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-green-600 hover:text-green-800 font-medium">
                Login
              </Link>
              <Link href="/register" className="text-green-600 hover:text-green-800 font-medium">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="container mx-auto px-4">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">Our Products</h2>

        {loadingProducts ? (
          <p className="text-center text-gray-500 text-xl">Loading products...</p>
        ) : errorProducts ? (
          <p className="text-center text-red-500 text-xl">{errorProducts}</p>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-500 text-xl">No products available at the moment. Please check back later!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden transition-transform duration-300 hover:scale-105">
                <img
                  src={product.image_urls[0] || '/images/default_product.png'}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-green-600 font-semibold text-lg mb-2">
                   ₹{Number(product.price).toFixed(2)}
</p>

                  <p className="text-gray-700 text-sm mb-4">{product.description.substring(0, 70)}...</p>
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>Category: <span className="font-medium">{product.category}</span></span>
                    <span>Stock: <span className="font-medium">{product.stock_quantity}</span></span>
                  </div>
                  <button className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors duration-300">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="container mx-auto px-4 mt-12 bg-white shadow-md p-6 rounded-lg">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">Latest from our YouTube Channel</h2>
        <div className="h-48 bg-gray-200 flex items-center justify-center rounded-lg text-gray-500">
            YouTube video feed will appear here!
        </div>
      </section>
    </div>
  );
}