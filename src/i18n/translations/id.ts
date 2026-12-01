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
		copyright: "© {year} Cantarium. Hak cipta dilindungi undang-undang.",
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
			"Sebuah inisiatif digital untuk melestarikan dan memperluas akses terhadap Gregorian Chant, khususnya di Indonesia.",

		originTitle: "Awal Mula",
		originBody1:
			"Cantarium berawal dari pengalaman saya sebagai organis gereja dan ketertarikan terhadap Gregorian Chant. Di Indonesia, banyak musisi gereja dan anggota paduan suara lebih terbiasa membaca notasi angka dibandingkan notasi Gregorian. Hal ini menjadi salah satu hambatan untuk mengenal repertoar Gregorian Chant yang lebih luas.",
		originBody2:
			"Meskipun partitur tersedia, mengadaptasikannya ke dalam notasi yang lebih familiar membutuhkan waktu. Akibatnya, pilihan lagu Gregorian yang digunakan sering kali terbatas pada repertoar yang sama, sementara banyak karya lainnya belum dikenal atau dieksplorasi. Saya mengalami sendiri keterbatasan tersebut. Dari situlah muncul keinginan untuk membuat sesuatu yang dapat membantu orang mengakses, mengenal, dan mempelajari Gregorian Chant dengan lebih mudah.",

		beliefTitle: "Mengapa Gregorian Chant?",
		beliefBody1:
			"Gregorian Chant bukan sekadar tradisi musik kuno. Ia memiliki akar yang kuat dalam sejarah, teologi, dan kehidupan liturgi Gereja Katolik. Bagi saya, Gregorian Chant merepresentasikan identitas musikal Katolik yang khas: musik sakral yang tumbuh dari tradisi dan spiritualitas Gereja sendiri.",
		beliefBody2:
			"Tradisi ini layak untuk lebih dikenal, dipraktikkan, dan mendapatkan tempat yang lebih utama dalam liturgi Katolik. Melestarikan tradisi ini bukan berarti hanya menyimpannya sebagai peninggalan sejarah atau manuskrip lama. Gregorian Chant seharusnya tetap menjadi sesuatu yang dapat dipelajari, dinyanyikan, dan dihayati.",

		whatTitle: "Apa Itu Cantarium?",
		whatBody1:
			"Cantarium adalah sebuah inisiatif digital yang menghadirkan repertoar dan sumber daya Gregorian Chant dalam lingkungan yang lebih mudah diakses. Cantarium menyediakan katalog nyanyian beserta notasinya, baik notasi Gregorian tradisional maupun notasi angka Indonesia.",
		whatBody2:
			"Pengguna dapat menjelajahi lagu, mempelajari melodinya, serta mengekspor materi musik dalam berbagai format digital. Bagi mereka yang belum terbiasa membaca notasi Gregorian, notasi angka dapat menjadi titik awal untuk mempelajarinya. Notasi angka bukan dimaksudkan untuk menggantikan notasi aslinya, melainkan menjadi jembatan antara pengetahuan yang sudah dimiliki dengan tradisi musik yang dapat mereka kenal lebih jauh.",

		approachTitle: "Pendekatan Kami",
		approachBody1:
			"Cantarium memanfaatkan teknologi untuk mengurangi hambatan praktis dalam mengakses Gregorian Chant. Digitalisasi bukanlah tujuan akhir, melainkan sarana agar repertoar Gregorian lebih mudah dijelajahi dan dipelajari. Hal ini menjadi penting terutama di Indonesia, di mana peningkatan pemahaman terhadap notasi Gregorian dapat membantu lebih banyak musisi, penyanyi, dan komunitas liturgi untuk mengenal tradisi ini.",
		approachBody2:
			"Cantarium merupakan inisiatif yang terus dikembangkan. Tujuannya bukan menciptakan ulang Gregorian Chant, melainkan turut mendukung keberlangsungannya dalam kehidupan Gereja.",

		acknowledgementsTitle: "Ucapan Terima Kasih",
		acknowledgementsBody:
			"Cantarium dikembangkan dengan memanfaatkan karya dan sumber daya dari berbagai proyek open-source yang telah ada sebelumnya. Kontribusi mereka menjadi referensi penting dalam pengembangan inisiatif ini.",

		credits: {
			gregobase:
				"Salah satu sumber awal repertoar Gregorian Chant dan transkripsi GABC.",
			jgabc:
				"Referensi teknis sekaligus sumber inspirasi dalam pengolahan data dan notasi Gregorian Chant.",
			exsurge: "Library open-source untuk merender notasi Gregorian Chant.",
			gregorio:
				"Proyek dan ekosistem open-source yang berfokus pada notasi serta typesetting Gregorian Chant.",
		},

		acknowledgementsNote:
			"Cantarium merupakan inisiatif independen dan tidak berafiliasi dengan proyek-proyek tersebut.",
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
