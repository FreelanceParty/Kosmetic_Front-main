import React, {useEffect, useState} from "react";
import CategoryList from "../../components/CategoryList/CategoryList.jsx";
import ProductSlider from "../../components/ProductSlider/ProductSlider.jsx";
import Cooperation from "../../components/Cooperation/Cooperation.jsx";
import Reviews from "../../components/Reviews/Reviews.jsx";
import axios from "axios";
import ReviewsMobile from "../../components/Reviews/ReviewsMobile";
import Skin1004Banner from "../../components/Banners/Skin1004Banner";
import Seo from "../../components/Seo/Seo";
import {ItemListContext, useItemListView} from "../../ads/useEcommerceTracking";
import {useSelector} from "react-redux";
import {getActiveCabinet, getIsLoggedIn} from "../../redux/auth/selectors";

const API_URL = process.env.REACT_APP_API_URL;

const HomePage = () => {
	const [christmasProducts, setChristmasProducts] = useState([]);
	const [discountProducts, setDiscountProducts] = useState([]);
	const [newProducts, setNewProducts] = useState([]);

	const [productReviews, setProductReviews] = useState([]);

	const isLoggedIn = useSelector(getIsLoggedIn);
	const activeCabinet = useSelector(getActiveCabinet);

	const christmasList = useItemListView(christmasProducts, {listName: "Головна: Christmas Glow", listId: "home_christmas"});
	const discountList = useItemListView(discountProducts, {listName: "Головна: Знижки", listId: "home_sale"});
	const newList = useItemListView(newProducts, {listName: "Головна: Новинки", listId: "home_new"});

	useEffect(() => {
		const fetchReviews = async () => {
			try {
				const response = await axios.get(`${API_URL}/productReviews`);
				const reviews = response.data;

				const shuffled = [...reviews].sort(() => 0.5 - Math.random());
				const randomReviews = shuffled.slice(0, 9);

				const reviewsWithProducts = await Promise.all(
					randomReviews.map(async (review) => {
						try {
							const productResponse = await axios.get(`${API_URL}/goods/${review.productId}`);
							return {...review, product: productResponse.data};
						} catch {
							return null;
						}
					})
				);

				setProductReviews(reviewsWithProducts.filter(Boolean));
			} catch (e) {
				console.error(e);
			}
		};

		fetchReviews();
	}, []);

	useEffect(() => {
		const fetchProduct = async () => {
			try {
				const [christmasResponse, saleResponse, newResponse] = await Promise.all([
					axios.get(`${API_URL}/goods/fetchPage`, {
						params: {page: 1, limit: 12, christmasGlow: true, onlyAvailable: true, sort: 'newest'}
					}),
					axios.get(`${API_URL}/goods/fetchPage`, {
						params: {page: 1, limit: 8, sale: true, onlyAvailable: true, sort: 'newest'}
					}),
					axios.get(`${API_URL}/goods/fetchPage`, {
						params: {page: 1, limit: 8, new: true, onlyAvailable: true, sort: 'newest'}
					}),
				]);

				const christmasGoods = christmasResponse?.data?.goods ?? [];
				const saleGoods = saleResponse?.data?.goods ?? saleResponse?.data ?? [];
				const newGoods = newResponse?.data?.goods ?? newResponse?.data ?? [];

				setChristmasProducts(Array.isArray(christmasGoods) ? christmasGoods : []);
				setDiscountProducts(Array.isArray(saleGoods) ? saleGoods : []);
				setNewProducts(Array.isArray(newGoods) ? newGoods : []);
			} catch (error) {
				console.log(error);
			}
		};
		fetchProduct();
	}, [isLoggedIn, activeCabinet]);
	return (
		<div>
			<Seo
				title="Корейська косметика оптом і в роздріб"
				description="Інтернет-магазин корейської косметики Beauty Blossom: оригінальні бренди Medi-Peel, Heimish, Missha та інші. Опт і роздріб, швидка доставка, подарунок у кожному замовленні."
			/>
			<Skin1004Banner/>
			<div className="flex flex-col gap-[60px] items-center py-10 px-2 xl:px-10">
				<h1 className="sr-only">Корейська косметика оптом і в роздріб</h1>
				{christmasProducts.length > 0 && (
					<ItemListContext.Provider value={christmasList}>
						<ProductSlider title="CHRISTMAS GLOW" products={christmasProducts} buttonRoute={'marker=christmas&'}/>
					</ItemListContext.Provider>
				)}
				<ItemListContext.Provider value={discountList}>
					<ProductSlider title="BEAUTY ЗНИЖКИ %" products={discountProducts} buttonRoute={'marker=sale&'}/>
				</ItemListContext.Provider>
				<ItemListContext.Provider value={newList}>
					<ProductSlider title="НОВИНКИ" products={newProducts} buttonRoute={'marker=new&'}/>
				</ItemListContext.Provider>
				<CategoryList/>
				<Cooperation/>
				<Reviews reviews={productReviews}/>
				<ReviewsMobile reviews={productReviews}/>
			</div>
		</div>
	);
};

export default HomePage;
