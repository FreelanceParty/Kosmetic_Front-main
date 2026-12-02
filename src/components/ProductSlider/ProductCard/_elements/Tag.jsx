const variants = {
	sale:      {title: 'SALE', bgClass: 'w-[69px] leading-[10px] bg-[#B5E9B7]'},
	new:       {title: 'NEW', bgClass: 'w-[69px] leading-[10px] bg-[#D6ECFF]'},
	christmas: {
		title:      'Christmas Glow',
		bgClass:    'px-3 bg-gradient-to-r from-[#163D2B] to-[#214E34] whitespace-nowrap',
		titleClass: 'inline-block leading-[18px] bg-gradient-to-r from-[#D4B87A] to-[#FFF5E6] bg-clip-text text-transparent font-semibold',
	},
};

const Tag = ({variant}) => {
	const {title, bgClass, titleClass = ''} = variants[variant];

	return (
		<div
			className={`flex items-center justify-center rounded-l-full h-[30px] font-medium text-sm ${bgClass}`}
		>
			<span className={titleClass}>{title}</span>
		</div>
	)
}

export const ProductTags = ({product, classes}) => {
	if (!product.christmasGlow && !product.sale && !product.new) {
		return null;
	}

	return (
		<div className={`absolute right-0 flex flex-col items-end z-9 ${classes}`}>
			{product.christmasGlow && <Tag variant="christmas"/>}
			{product.sale && <Tag variant="sale"/>}
			{product.new && <Tag variant="new"/>}
		</div>
	);
}

export default Tag;
