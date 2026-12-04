/** @format */

import type { TranslationDictionary } from "./en";

export const id: TranslationDictionary = {
	app: {
		title: "Cantarium",
		subtitle: "Arsip Nyanyian Gregorian",
	},
	language: {
		label: "Bahasa",
	},
	nav: {
		home: "Beranda",
		mass: "Nyanyian Misa",
		office: "Ibadat Harian",
		other: "Nyanyian Lain",
		bookmarks: "Bookmark",
		about: "Tentang",
		primary: "Utama",
		menu: "Menu",
		openMenu: "Buka menu",
		closeMenu: "Tutup menu",
		footer: "Kaki halaman",
		navigate: "Navigasi",
	},
	common: {
		chant: "Nyanyian",
		chants: "nyanyian",
		mode: "Mode",
		modeWithNumber: "Mode {mode}",
		modeUnspecified: "Mode tidak disebutkan",
		unspecified: "Tidak disebutkan",
		unclassified: "Tanpa klasifikasi",
		unspecifiedOther: "Tidak disebutkan / lain-lain",
		notInModes: "Tidak termasuk mode I–VIII",
		tagNumber: "Tag #{id}",
		chantNumber: "Nyanyian #{id}",
		page: "Halaman {page} dari {total}",
		pageSlash: "Halaman {page} / {total}",
		previous: "Sebelumnya",
		next: "Berikutnya",
		showing: "Menampilkan {start}–{end} dari {total}",
		perPage: "Per halaman",
		clearSearch: "Hapus pencarian",
		searchChants: "Cari nyanyian",
		close: "Tutup",
		sourceUnavailable: "Informasi sumber tidak tersedia.",
		viewChant: "Lihat nyanyian →",
		backToHome: "Kembali ke beranda",
		browseChants: "Jelajahi nyanyian",
		browseRepertoire: "Jelajahi repertoar",
		pageAbbreviation: "hlm.",
		sequence: "urutan {number}",
		extent: "cakupan {number}",
	},
	header: {
		searchPlaceholder: "Cari di arsip",
	},
	footer: {
		description:
			"Arsip digital untuk menjelajahi nyanyian Gregorian, lengkap dengan rujukan sumber dan notasi GABC asli.",
		copyright: "© {year} Cantarium.",
		sourceData: "Sumber data: GregoBase.",
	},
	home: {
		eyebrow: "Arsip Nyanyian Gregorian",
		title: "Cantarium",
		description:
			"Arsip modern nyanyian Gregorian: jelajahi repertoar Latin Misa dan Ibadat Harian, dengan metadata liturgi dan konteks modal dalam satu tempat.",
		searchPlaceholder: "Cari berdasarkan judul, insipit, atau mode",
		aboutCantarium: "Tentang Cantarium",
		cantusGregorianus: "Cantus gregorianus",
		stats: {
			chants: "Nyanyian",
			sources: "Sumber",
			tags: "Tag",
			exportDate: "Tanggal ekspor",
		},
		repertoireEyebrow: "Repertoar",
		repertoireTitle: "Jelajahi repertoar",
		repertoireDescription:
			"Tiga pintu masuk ke tradisi nyanyian, dari Ordinarium Misa hingga ibadat Ibadat Harian.",
		repertoireItems: {
			mass: {
				title: "Nyanyian Misa",
				description:
					"Nyanyian Ordinarium dan Proprium yang dinyanyikan dalam Misa sepanjang tahun liturgi.",
			},
			office: {
				title: "Ibadat Harian",
				description:
					"Himne, antifon, mazmur, dan responsoria dari doa harian Gereja.",
			},
			other: {
				title: "Nyanyian Lain",
				description:
					"Repertoar devosional dan tambahan di luar siklus inti Misa dan Ibadat Harian.",
			},
		},
		chantsLink: "{count} nyanyian →",
		featuredEyebrow: "Pilihan",
		featuredTitle: "Nyanyian pilihan",
		featuredDescription: "Sebuah pilihan kecil dari seluruh repertoar.",
		viewAll: "Lihat semua nyanyian →",
		theoryEyebrow: "Teori",
		theoryTitle: "Delapan mode Gregorian",
		theoryDescription:
			"Sistem modal yang membentuk melodi dan karakter repertoar nyanyian, beserta jumlah nyanyian yang tercatat dalam setiap mode.",
		modeChants: "{count} nyanyian",
		aboutEyebrow: "Tentang",
		aboutTitle: "Arsip nyanyian yang hidup",
		aboutBody1:
			"Cantarium menghimpun nyanyian Gregorian dalam bentuk yang mudah dibaca, dijelajahi, dan dipelajari. Setiap entri memadukan insipit Latin dengan metadata liturgi, rujukan sumber, dan konteks modal yang diambil dari dataset GregoBase.",
		aboutBody2:
			"Arsip ini sedang disiapkan untuk dua sistem notasi: notasi persegi tradisional dan notasi angka Indonesia. Keduanya nantinya akan bersumber dari bahan yang sama.",
		readAbout: "Baca tentang proyek ini →",
	},
	repertoire: {
		eyebrow: "Repertoar",
		mass: {
			title: "Nyanyian Misa",
			description:
				"Nyanyian Ordinarium dan Proprium Misa, diambil dari Kyriale dan Graduale.",
			searchPlaceholder: "Cari nyanyian Misa",
		},
		office: {
			title: "Ibadat Harian",
			description:
				"Himne, antifon, mazmur, dan responsoria yang dinyanyikan sepanjang ibadat, dari Matutinum hingga Completorium.",
			searchPlaceholder: "Cari nyanyian ibadat",
		},
		other: {
			title: "Nyanyian Lain",
			description:
				"Repertoar tambahan di luar kode Misa dan Ibadat Harian, termasuk catatan tanpa klasifikasi.",
			searchPlaceholder: "Cari nyanyian lain",
		},
	},
	search: {
		eyebrow: "Pencarian",
		title: "Cari di arsip",
		results: "Hasil untuk “{query}” di antara {count} nyanyian.",
		description:
			"Cari setiap nyanyian berdasarkan insipit, ID, nomor Cantus Index, bagian ibadat, versi, transkriptor, sumber, atau tag.",
		placeholder: "Cari di arsip",
	},

	about: {
		eyebrow: "Tentang",
		title: "Tentang Cantarium",
		description:
			"Membantu lebih banyak orang mengenal, mempelajari, dan melestarikan tradisi Gregorian Chant.",

		originTitle: "Awal Mula",
		originBody1:
			"Saya selalu tertarik pada tradisi musik Gereja Katolik, terutama Gregorian Chant. Sebagai organis gereja, saya berkesempatan melayani Misa dalam Ritus Romawi bentuk biasa maupun Misa Tridentina. Ketika liturgi menggunakan nyanyian Proper berbahasa Latin, saya selalu tertarik untuk mempelajarinya lebih jauh. Ada sesuatu dalam musik ini yang membuat saya ingin mengenal tradisi di baliknya.",

		originBody2:
			"Ketertarikan itu ternyata tidak selalu mudah diikuti. Banyak Gregorian Chant, terutama nyanyian Proper, tidak tersedia dalam buku nyanyian Katolik Indonesia yang familiar seperti Puji Syukur. Untuk mempelajarinya, saya harus membaca notasi Gregorian aslinya. Saya sudah cukup lama belajar membaca notasi tersebut dan dapat mengikuti melodi yang relatif sederhana, termasuk beberapa nyanyian dari Graduale Romanum edisi revisi. Namun, repertoar yang digunakan dalam Misa Tridentina sering kali jauh lebih menantang. Beberapa nyanyian Proper memiliki melodi panjang dan rumit, sehingga membutuhkan pemahaman notasi Gregorian yang lebih matang. Sampai sekarang, kemampuan itu masih terus saya pelajari.",

		originBody3:
			"Kendala lain muncul ketika saya ingin memainkan Gregorian Chant sebagai organis. Saya sering harus mencari transkripsi notasi angkanya terlebih dahulu. Jika belum tersedia, saya perlu membuatnya sendiri. Pekerjaan ini membutuhkan waktu, terutama ketika saya sedang mempersiapkan musik untuk Misa atau ingin mencoba nyanyian yang belum pernah dimainkan.",

		originBody4:
			"Saya kemudian berpikir, seharusnya ada cara yang lebih praktis untuk mengakses repertoar ini, terutama bagi musisi gereja di Indonesia yang lebih terbiasa membaca notasi angka. Dari pemikiran itulah Cantarium mulai dibangun. Proyek ini berangkat dari pengalaman pribadi: keinginan untuk mempelajari dan memainkan lebih banyak Gregorian Chant, tanpa harus selalu menghabiskan waktu tambahan untuk menyiapkan materinya.",

		beliefTitle: "Mengapa Gregorian Chant?",
		beliefBody1:
			"Bagi saya, Gregorian Chant merupakan bagian penting dari identitas musik sakral Gereja Katolik. Melodinya menyimpan tradisi doa, teologi, dan kehidupan liturgi yang diwariskan selama berabad-abad. Gregorian Chant bukan sekadar musik dari masa lampau, melainkan bagian dari warisan rohani dan musikal Gereja.",

		beliefBody2:
			"Saya berharap Gregorian Chant semakin dikenal di kalangan umat Katolik dan mendapat tempat yang lebih besar dalam kehidupan liturgi. Tradisi sekaya ini seharusnya tidak hanya dikenal melalui buku-buku lama atau rekaman. Gregorian Chant perlu terus dinyanyikan, dipelajari, dan dihidupi dalam Gereja hingga hari ini.",

		whatTitle: "Apa Itu Cantarium?",
		whatBody1:
			"Cantarium adalah platform digital untuk menjelajahi Gregorian Chant. Di dalamnya, pengguna dapat menemukan katalog nyanyian beserta notasi kotak Gregorian dan notasi angka Indonesia.",

		whatBody2:
			"Pengguna juga dapat mempelajari melodi setiap nyanyian dan mengekspor materinya ke dalam format digital. Notasi angka disediakan sebagai bantuan bagi mereka yang lebih terbiasa menggunakannya. Dengan begitu, mereka dapat mulai mempelajari repertoar Gregorian tanpa harus langsung menguasai notasi aslinya.",

		approachTitle: "Pendekatan Kami",
		approachBody1:
			"Saya melihat teknologi sebagai sarana untuk mempermudah orang mengakses dan mempelajari repertoar ini. Sebuah nyanyian seharusnya tidak sulit dijangkau hanya karena sumber yang tersedia menggunakan notasi yang belum familiar bagi sebagian orang. Cantarium berusaha mengumpulkan materi tersebut dan menyediakan alat bantu agar musisi serta komunitas liturgi dapat menggunakannya.",

		approachBody2:
			"Cantarium masih terus dikembangkan. Saya berharap proyek ini dapat ikut menjaga agar Gregorian Chant tetap dikenal dan dinyanyikan dalam kehidupan Gereja, khususnya di tengah komunitas Katolik Indonesia.",

		creatorTitle: "Tentang Pembuat",
		creatorBody1:
			"Cantarium dibuat oleh Stanislaus Alva, seorang organis gereja dan software engineer yang memiliki ketertarikan pada musik sakral, sejarah liturgi, serta tradisi Gereja Katolik dari masa lampau.",

		creatorBody2:
			"Proyek ini mempertemukan dua bidang yang dekat dengan kesehariannya: musik dan pengembangan perangkat lunak. Berawal dari kebutuhan pribadi untuk mempelajari dan memainkan Gregorian Chant dengan lebih mudah, Cantarium kemudian dikembangkan dengan harapan dapat bermanfaat bagi musisi dan komunitas gereja lainnya.",

		creatorLinkLabel: "Kunjungi website pribadi",

		acknowledgementsTitle: "Ucapan Terima Kasih",
		acknowledgementsBody:
			"Cantarium tidak akan terbentuk seperti sekarang tanpa karya dan sumber daya dari beberapa proyek yang sudah lebih dahulu hadir. Saya berterima kasih kepada mereka yang telah membagikan karyanya dan membantu komunitas Gregorian Chant mengakses sumber daya tersebut.",

		credits: {
			gregobase:
				"Salah satu sumber awal untuk repertoar Gregorian Chant dan transkripsi GABC.",
			jgabc:
				"Referensi teknis yang membantu pengolahan data dan notasi Gregorian Chant.",
			exsurge:
				"Library open-source yang digunakan untuk merender notasi Gregorian Chant.",
			gregorio: "Proyek open-source untuk notasi dan typesetting Gregorian.",
		},

		acknowledgementsNote:
			"Cantarium merupakan proyek independen dan tidak berafiliasi dengan proyek-proyek tersebut.",
	},

	notFound: {
		eyebrow: "Tidak ditemukan",
		description: "Halaman yang Anda cari tidak ada atau telah berpindah.",
	},
	dataset: {
		loading: "Memuat arsip…",
		errorTitle: "Arsip tidak dapat dimuat",
		reload: "Muat ulang halaman untuk mencoba lagi.",
	},
	browser: {
		sortBy: "Urutkan berdasarkan",
		sort: {
			incipit: "Insipit A–Z",
			mode: "Mode",
			idAsc: "ID nyanyian naik",
			idDesc: "ID nyanyian turun",
		},
		count: "{count} nyanyian",
		emptyTitle: "Tidak ada nyanyian ditemukan",
		emptyQuery: "Tidak ada yang cocok dengan “{query}” pada filter saat ini.",
		emptyFilters: "Tidak ada nyanyian yang cocok dengan filter saat ini.",
		clear: "Hapus pencarian dan filter",
		filters: {
			officePart: "Jenis nyanyian",
			allOfficeParts: "Semua jenis nyanyian",
			mode: "Mode",
			allModes: "Semua mode",
			version: "Versi",
			allVersions: "Semua versi",
			tag: "Tag",
			allTags: "Semua tag",
			source: "Sumber",
			allSources: "Semua sumber",
			clearAll: "Hapus semua filter",
		},
	},
	bookmark: {
		add: "Tambah bookmark",
		remove: "Hapus bookmark",
	},
	bookmarks: {
		eyebrow: "Bookmark",
		title: "Nyanyian tersimpan",
		description:
			"Nyanyian yang Anda tandai, tersimpan di browser ini. Yang terbaru muncul lebih dahulu.",
		emptyTitle: "Belum ada bookmark",
		emptyMessage:
			"Tandai nyanyian dari katalog dan nyanyian itu akan muncul di sini.",
		missing: "{count} nyanyian yang ditandai tidak lagi ada di arsip.",
		removeMissing: "Hapus bookmark yang tidak tersedia",
	},
	chant: {
		notFoundEyebrow: "Tidak ditemukan",
		notFoundTitle: "Nyanyian tidak ditemukan",
		notFoundMessage:
			"Tidak ada nyanyian dengan pengenal “{id}”. Mungkin telah dihapus atau tautannya salah.",
		backTo: "← {name}",
		chantNumber: "Nyanyian #{id}",
		decorativeInitial: "Inisial dekoratif",
		textNotation: "Teks dan notasi nyanyian",
		metadata: "Metadata",
		sourceReferences: "Rujukan sumber",
		tags: "Tag",
		related: "Nyanyian terkait",
		commentary: "Komentar",
		remarks: "Catatan",
		noSources: "Tidak ada rujukan sumber yang tercatat untuk nyanyian ini.",
		noTags: "Tidak ada tag yang ditetapkan untuk nyanyian ini.",
		previous: "← Sebelumnya",
		next: "Berikutnya →",
		first: "Nyanyian pertama dalam arsip",
		last: "Nyanyian terakhir dalam arsip",
		navigation: "Navigasi nyanyian",
		metadataLabels: {
			chantId: "ID Nyanyian",
			cantusIndex: "Cantus Index",
			officePart: "Bagian ibadat",
			mode: "Mode",
			modeVariation: "Variasi mode",
			version: "Versi",
			transcriber: "Transkriptor",
		},
	},
	notation: {
		notationType: "Jenis notasi",
		gregorian: "Gregorian",
		numbered: "Angka",
		gregorianTitle: "Notasi persegi Gregorian",
		numberedTitle: "Notasi angka",
		renderedFromGabc: "Dirender dari GABC",
		gabcSource: "Sumber GABC",
		showRaw: "Tampilkan teks mentah",
		hideRaw: "Sembunyikan teks mentah",
		noGabc: "Tidak ada sumber GABC untuk nyanyian ini.",
		gabcVerses: "Ayat GABC",
		verses: "Ayat",
		gloriaPatri: "Gloria Patri",
		incompleteGloria: "Teks Gloria Patri dalam sumber ini tidak lengkap.",
		abbreviatedGloria: "Gloria Patri disingkat dalam sumber",
		abbreviatedGloriaDetail:
			"Sumber hanya menotasikan incipit dan penutup EUOUAE. Teks Gloria Patri lengkap ditampilkan di bawah, tetapi melodinya tidak dikodekan, sehingga tidak diselaraskan dengan nada penutup.",
		gregorioSource: "Sumber GregorioTeX",
		terminationAmbiguous:
			"Terdapat beberapa formula penutup; sumber tidak memilih salah satunya.",
		terminationEuouae:
			"Penanda EUOUAE ada, tetapi tidak ada formula penutup yang dikodekan.",
		terminationMissing:
			"Tidak ada informasi penutup yang dikodekan dalam sumber.",
		rendering: "Merender notasi Gregorian…",
		gregorianUnavailable: "Notasi Gregorian tidak tersedia untuk nyanyian ini.",
		gregorianError: "Notasi Gregorian tidak dapat dirender.",
		gregorianAria: "Notasi persegi Gregorian untuk nyanyian ini",
		numberedUnavailable: "Notasi angka tidak tersedia untuk nyanyian ini.",
		numberedError: "Notasi angka tidak dapat dibuat.",
		intact: "Catatan nyanyian tetap utuh; hanya tampilan notasi yang gagal.",
		modalConflict: "Konflik metadata modal",
		modalUnknown: "Finalis modal tidak diketahui",
		messageConflict:
			"Mode dan finalis tidak sesuai. Menampilkan angka tanpa transposisi dengan C = 1.",
		messageUnresolved:
			"Tidak ada mode atau finalis yang dapat diandalkan. Menampilkan angka tanpa transposisi dengan C = 1.",
		defaultTitle: "Notasi angka",
		fit: "Pas",
		width: "Lebar",
		pngAll: "PNG semua",
		previousPage: "Halaman sebelumnya",
		nextPage: "Halaman berikutnya",
		zoomOut: "Perkecil",
		zoomReset: "Atur ulang zoom ke 100%",
		zoomIn: "Perbesar",
		fitPage: "Sesuaikan halaman dengan layar",
		fitWidth: "Sesuaikan dengan lebar dokumen",
		viewScroll: "Gulir",
		viewPage: "Halaman",
		exportPng: "Ekspor halaman ini sebagai PNG 300 DPI",
		exportPngAll: "Ekspor setiap halaman sebagai file PNG 300 DPI terpisah",
		exportPdf: "Ekspor seluruh dokumen sebagai PDF multi-halaman",
		buildingPdf: "Menyusun PDF…",
		renderingPng: "Merender PNG…",
		enterFullscreen: "Masuk mode layar penuh",
		exitFullscreen: "Keluar dari layar penuh",
		exportFailed: "Ekspor gagal. Silakan coba lagi.",
		preparing: "Menyiapkan dokumen…",
		subtitleUnknown: "Notasi angka · Mode tidak diketahui",
		subtitleMode: "Notasi angka · Mode {mode}{name}",
		modalNormalized: "Finalis {from} → C · {semitones} semiton",
		modalConflictFoot: "Finalis tidak diketahui · konflik metadata",
		modalUntransposed: "Finalis tidak diketahui · tanpa transposisi (C = 1)",
		a4Page: "Halaman A4 {page} dari {total}",
		degree: "derajat {degree}",
		accidental: {
			doubleFlat: "mol ganda",
			flat: "mol",
			natural: "netral",
			sharp: "kres",
			doubleSharp: "kres ganda",
		},
		octaveAbove: "di atas",
		octaveBelow: "di bawah",
		oneOctave: "satu oktaf",
		nOctaves: "{count} oktaf",
		shortPause: "jeda singkat",
		majorBoundary: "batas mayor",
	},
};
