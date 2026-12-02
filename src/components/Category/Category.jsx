import React, {useEffect, useState} from "react";
import {Link, useLocation, useNavigate, useSearchParams} from "react-router-dom";
import ChevronRightIcon from "../../components/Icons/ChevronRightIcon";
import axios from "axios";
import ProductCard from "../../components/ProductSlider/ProductCard/ProductCard";
import Paginator from "../../components/Paginator";
import {routeHelper} from "../../utils/helpers/routeHelper";
import Filter from "./_elements/Filter";
import BrandFilter from "./_elements/BrandFilter";
import PriceFilter from "./_elements/PriceFilter";
import {combinedSortComparator, sortOptions} from "../../utils/helpers/sort";
import {applyFiltersToProducts, defaultFilters, getConvertedFiltersForProducts, getDefaultFilters} from "../../utils/helpers/filter";
import {useSelector} from "react-redux";
import {getOptUser, getDropUser} from "../../redux/auth/selectors";
import {resolveUserPrice} from "../../utils/helpers/priceByUser";
import {filterProductsBy} from "../../utils/enums/headerMegaMenu";
import FilterIcon from "../Icons/FilterIcon";
import CloseCrossIcon from "../Icons/CloseCrossIcon";
import Button from "../ButtonNew/Button";
import {Loader} from "../Loader/Loader";
import {useMedia} from "../../utils/hooks/useMedia";
import {ItemListContext, useItemListView} from "../../ads/useEcommerceTracking";

const REACT_APP_API_URL = process.env.REACT_APP_API_URL;

const Category = () => {
	const isOptUser = useSelector(getOptUser);
	const isDropUser = useSelector(getDropUser);
	const {getCategoryByRoute} = routeHelper();
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();

	const category = getCategoryByRoute(location.pathname);

	const {isDesktopScreen} = useMedia();
	const MobileHeadingTag = isDesktopScreen ? "div" : "h1";
	const DesktopHeadingTag = isDesktopScreen ? "h1" : "div";
	const [loading, setLoading] = useState(false);

	const [initialProducts, setInitialProducts] = useState(null);
	const [subCategories, setSubCategories] = useState(null);

	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(0);
	const pageSize = 30;
	const [currentPageItems, setCurrentPageItems] = useState(null);

	const [filteredItems, setFilteredItems] = useState(null);
	const [chosenSubCategory, setChosenSubCategory] = useState(null);

	const [selectedSortOption, setSelectedSortOption] = useState(
		localStorage.getItem('selectedSortOption') ?? 'default'
	);
	const [isSortOpen, setSortOpen] = useState(false);

	const [filters, setFilters] = useState(defaultFilters);
	const [priceFilter, setPriceFilter] = useState(null);
	const [chosenFilters, setChosenFilters] = useState([]);
	const [chosenBrands, setChosenBrands] = useState([]);
	const [brands, setBrands] = useState([]);
	const [minPrice, setMinPrice] = useState(null);
	const [maxPrice, setMaxPrice] = useState(null);
	const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

	const itemList = useItemListView(currentPageItems, {
		listId:   `category_${location.pathname.split("/").filter(Boolean).slice(1).join("_") || "all"}`,
		listName: [category ?? "Каталог", searchParams.get("category"), searchParams.get("subcategory"), chosenSubCategory]
			.filter(Boolean)
			.join(" / "),
		isLoading: loading,
	});

	function handleBrandOptionChange(brandTitle, isChecked) {
		if (isChecked) {
			setChosenBrands(prev => [...prev, brandTitle]);
		} else {
			setChosenBrands(prev => prev.filter(b => b !== brandTitle));
		}
	}

	function handleSortOptionChange(optionId) {
		setSelectedSortOption(optionId);
		localStorage.setItem('selectedSortOption', optionId);
		setSortOpen(false);

		if (!filteredItems) {
			return;
		}

		let sorted = [...filteredItems];

		if (optionId === 'default') {
			sorted = [...initialProducts];
			sorted = chosenSubCategory
				? sorted.filter(p => p.subCategory === chosenSubCategory)
				: sorted;
		}

		sorted.sort((a, b) => combinedSortComparator(a, b, optionId));

		setFilteredItems(sorted);
		setCurrentPageItems(sorted.slice(0, pageSize));
		setPage(1);
	}

	function goToPage(pageNumber) {
		const start = (pageNumber - 1) * pageSize;
		const end = start + pageSize;
		setCurrentPageItems(filteredItems.slice(start, end));
		setPage(pageNumber);
	}

	useEffect(() => {
		if (!initialProducts) {
			return;
		}

		let items = chosenSubCategory
			? initialProducts.filter(p => p.subCategory === chosenSubCategory)
			: initialProducts;
		items = applyFiltersToProducts(items, chosenFilters, priceFilter, chosenBrands);
		items.sort((a, b) => combinedSortComparator(a, b, selectedSortOption));
		setFilteredItems(items);
		setCurrentPageItems(items.slice(0, pageSize));
		setTotalPages(Math.ceil(items.length / pageSize));
		setPage(1);
	}, [chosenSubCategory, initialProducts, selectedSortOption, chosenFilters, priceFilter, chosenBrands]);

	useEffect(() => {
		const fetchProducts = async () => {
			if (!category) {
				setLoading(false);
				setInitialProducts([]);
				setFilteredItems([]);
				setCurrentPageItems([]);
				setTotalPages(0);
				return;
			}
			try {
				setLoading(true);
				const searchFromPrice = searchParams.get("fromPrice");
				const searchToPrice = searchParams.get("toPrice");
				const params = {
					...(searchFromPrice ? {fromPrice: searchFromPrice} : {}),
					...(searchToPrice ? {toPrice: searchToPrice} : {}),
				};
				const response = await axios.get(
					`${REACT_APP_API_URL}/goods/findByCategory/${category}`,
					{params}
				);
				//setLoading(false);
				let products = response.data;
				const searchCategory = searchParams.get("category");
				const searchSubCategory = searchParams.get("subcategory");
				if (searchCategory || searchSubCategory) {
					const isCategory = searchCategory !== null;
					products = filterProductsBy(products, isCategory, isCategory ? searchCategory : searchSubCategory);
				}

				if (searchFromPrice || searchToPrice) {
					const from = searchFromPrice ? Number(searchFromPrice) : null;
					const to = searchToPrice ? Number(searchToPrice) : null;
					products = (products ?? []).filter((p) => {
						const price = Number(resolveUserPrice(p, {isOptUser, isDropUser}));
						if (!Number.isFinite(price)) {
							return false;
						}
						if (from !== null && Number.isFinite(from) && price < from) {
							return false;
						}
						if (to !== null && Number.isFinite(to) && price > to) {
							return false;
						}
						return true;
					});
				}
				setInitialProducts(products);
				setFilteredItems(products);
				const brands = [...new Set(products.map(p => p.brand).filter(Boolean))].sort();
				const brandObjects = getOptionsFromTitles(brands);
				setBrands(brandObjects);
				setCurrentPageItems(products.slice(0, pageSize))
				setTotalPages(Math.ceil(products.length / pageSize));
				const allFilters = await getConvertedFiltersForProducts(products);
				const merged = [...getDefaultFilters(products), ...allFilters];
				merged.sort((a, b) => a.order - b.order);
				setFilters(merged);

				const prices = products.map(p => resolveUserPrice(p, {isOptUser, isDropUser}));
				const min = Math.min(...prices);
				const max = Math.max(...prices);
				setMinPrice(min);
				setMaxPrice(max);
				setLoading(false);
			} catch (error) {
				console.log(error);
				setLoading(false);
			}
		};
		setInitialProducts(null);
		setFilteredItems(null);
		setCurrentPageItems(null);
		setChosenSubCategory(null);
		setChosenFilters([]);
		setChosenBrands([]);
		setPriceFilter(null);
		fetchProducts();
	}, [category, location.search, isOptUser, isDropUser]);

	useEffect(() => {
		if (isMobileFiltersOpen) {
			document.body.style.overflow = "hidden";
			return;
		}
		document.body.style.overflow = "";
	}, [isMobileFiltersOpen]);

	function getOptionsFromTitles(titles) {
		return titles.map(title => ({
			title: title,
			id:    title
				       .toLowerCase()
				       .trim()
				       .replace(/\s+/g, '_')
				       .replace(/[^\w_]/g, '')
		}));
	}

	const handlePriceChange = (priceRange) => {
		setPriceFilter(priceRange);
	};

	function handleFilterOptionChange(optionId, isChecked) {
		if (isChecked) {
			setChosenFilters(prev => [...prev, optionId]);
		} else {
			setChosenFilters(prev => prev.filter(item => item !== optionId));
		}
	}

	return (
		<div className="flex flex-col gap-8 md:gap-10 mx-auto w-full max-w-[1440px] pt-2 px-5">
			<MobileHeadingTag className="flex lg:hidden py-[10px] font-semibold text-lg justify-center border-b border-[#F6F6F6]">
				{category}
			</MobileHeadingTag>
			<div className="flex justify-between w-full">
				<div className="gap-[10px] items-center text-[#000E55] text-sm hidden lg:flex h-6">
					<Link className="cursor-pointer" to="/">Головна</Link>
					<div className="border-l border-gray-700 h-full"></div>
					<DesktopHeadingTag>{category}</DesktopHeadingTag>
				</div>
				<button
					type="button"
					className="gap-[10px] items-center text-[#000E55] text-sm flex lg:hidden h-6"
					onClick={() => setIsMobileFiltersOpen(true)}
				>
					<div className="border-l border-gray-700 h-full"></div>
					<div className="flex items-center gap-2">
						<FilterIcon classes="h-4 w-4"/>
						<div>Фільтри</div>
					</div>
					<div className="border-l border-gray-700 h-full"></div>
				</button>
				<div onClick={() => {
					setSortOpen(prev => !prev)
				}} className="relative gap-[10px] items-center text-[#000E55] text-sm flex h-6 cursor-pointer">
					<div className="border-l border-gray-700 h-full"></div>
					<div>Сортувати</div>
					<ChevronRightIcon classes="w-3 h-3"/>
					<div className="border-l border-gray-700 h-full"></div>
					{isSortOpen &&
						<div className="absolute top-full right-0 w-fit z-20 flex flex-col py-4 bg-white shadow-2xl cursor-default">
							{sortOptions.map(option => (
								<div
									key={option.id}
									className={`py-2 px-4 truncate cursor-pointer ${
										selectedSortOption === option.id
											? 'bg-[#FFE8F5]'
											: 'hover:bg-gray-100'
									}`}
									onClick={() => handleSortOptionChange(option.id)}
								>
									{option.label}
								</div>
							))}
						</div>
					}
				</div>
			</div>
			<div className="flex gap-6">
				<div className="hidden lg:flex flex-col min-w-[335px] max-w-[335px]">
					{filters.map((filter, index) => (
						<Filter key={index} title={filter.title} options={filter.options} onOptionChange={handleFilterOptionChange}/>
					))}
					{brands.length > 0 &&
						<BrandFilter title={"Бренди"} options={brands} onOptionChange={handleBrandOptionChange}/>
					}
					{(minPrice && maxPrice) &&
						<PriceFilter title={'Ціна'} onChange={handlePriceChange} from={minPrice} to={maxPrice}/>
					}
				</div>
				{isMobileFiltersOpen && (
					<div className="fixed inset-0 z-50 bg-white">
						<div className="flex flex-col h-full">
							<div className="flex justify-between items-center px-5 py-5 border-b border-[#F6F6F6]">
								<div className="font-semibold text-sm leading-[10px]">ФІЛЬТРИ</div>
								<CloseCrossIcon
									classes="h-[13px] w-[13px] cursor-pointer"
									onClick={() => setIsMobileFiltersOpen(false)}
								/>
							</div>
							<div className="flex-1 overflow-y-auto px-5 pt-4 pb-6">
								<div className="flex flex-col">
									{filters.map((filter, index) => (
										<Filter
											key={index}
											title={filter.title}
											options={filter.options}
											onOptionChange={handleFilterOptionChange}
										/>
									))}
									{brands.length > 0 && (
										<BrandFilter
											title={"Бренди"}
											options={brands}
											onOptionChange={handleBrandOptionChange}
										/>
									)}
									{(minPrice && maxPrice) && (
										<PriceFilter
											title={'Ціна'}
											onChange={handlePriceChange}
											from={minPrice}
											to={maxPrice}
										/>
									)}
								</div>
							</div>
							<div className="px-5 py-4 border-t border-[#F6F6F6] mb-10">
								<Button
									type="primary"
									text="ЗАСТОСУВАТИ"
									classes="w-full h-[43px] rounded-md bg-[#DA469A] text-white font-semibold"
									onClick={() => setIsMobileFiltersOpen(false)}
								/>
							</div>
						</div>
					</div>
				)}
				{loading ? (
					<div className="flex justify-center items-center w-full min-h-screen">
						<Loader/>
					</div>
				) : category !== null && (
					<div className="flex flex-col gap-10 w-full">
						{subCategories !== null && (
							<div className="flex flex-wrap gap-4">
								{subCategories.map((category, index) => (
									<div
										key={index}
										className={`bg-[#F6F6F6] px-4 py-[10px] rounded-[30px] cursor-pointer hover:bg-[#FFE8F5] leading-[10px] ${chosenSubCategory === category && 'bg-[#FFE8F5]'}`}
										onClick={() =>
											setChosenSubCategory(prev => prev === category ? null : category)
										}
									>
										{category}
									</div>
								))}
							</div>
						)}
						{currentPageItems?.length > 0 ? (
							<div className="flex flex-col gap-5 items-center mb-5 w-full">
								<div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3 gap-4">
									<ItemListContext.Provider value={itemList}>
										{currentPageItems.map((product, index) => (
											<ProductCard key={product.id} product={product} eager={index < 4}/>
										))}
									</ItemListContext.Provider>
								</div>
								{totalPages > 1 &&
									<Paginator
										totalPages={totalPages}
										currentPage={page}
										onChange={(newPage) => goToPage(newPage)}
									/>}
							</div>
						) : (
							<div className="flex flex-col gap-5 items-center">
								<div>Нічого не знайдено</div>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default Category;
