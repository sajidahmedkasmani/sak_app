import Link from "next/link";
import { User, Share2, GraduationCap, Wrench, FolderKanban, Store, Images, Inbox, LogOut, ExternalLink, ChevronDown, type LucideIcon } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { rows } from "@/lib/data";
import { PLATFORMS } from "@/lib/socials";
import SocialIcon from "@/lib/SocialIcon";
import { logout, updateProfile, updateSocials, updateBusiness, saveItem, deleteItem } from "./actions";
import { Field, FieldBy, Save, Card, type F } from "./ui";
import DeleteButton from "./DeleteButton";

const TABS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "social", label: "Social links", icon: Share2 },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "businesses", label: "Businesses", icon: Store },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "messages", label: "Messages", icon: Inbox },
];

const ORDER: F = { name: "order", label: "Order", kind: "number", hint: "Chhota number pehle." };
const EDU: F[] = [
  { name: "type", label: "Type", kind: "select", options: [["education", "Education"], ["course", "Course / training"]] },
  { name: "title", label: "Institution", required: true, placeholder: "Smart School" },
  { name: "detail", label: "Class / program", placeholder: "Matric" },
  { name: "period", label: "Period (optional)", placeholder: "Aug 2024 - Sep 2025" },
  ORDER,
];
const SKILL: F[] = [{ name: "category", label: "Category", required: true, placeholder: "Frontend" }, { name: "name", label: "Skill", required: true, placeholder: "React" }, ORDER];
const PROJECT: F[] = [
  { name: "title", label: "Title", required: true },
  { name: "category", label: "Category", kind: "select", options: [["web", "Web & apps"], ["ml", "Data science & ML"]] },
  { name: "tech", label: "Tech", required: true, placeholder: "Next.js, MySQL", hint: "Commas se alag karein." },
  { name: "live", label: "Live link", placeholder: "https://" },
  { name: "github", label: "GitHub link", placeholder: "https://github.com/..." },
  ORDER,
  { name: "description", label: "Description", kind: "area", required: true, wide: true },
  { name: "featured", label: "Featured", kind: "check" },
];
const GALLERY: F[] = [
  { name: "type", label: "Type", kind: "select", options: [["image", "Image"], ["video", "Video"]] },
  { name: "src", label: "File or link", required: true, placeholder: "/gallery/photo1.jpg", hint: "Image: public/gallery/ mein rakh kar path likhein ya full URL. Video: mp4 path ya YouTube link." },
  { name: "caption", label: "Caption", wide: true },
  ORDER,
];

/* Add form + edit list ka reusable block */
function Collection({ table, title, note, fields, items, heading, sub, extraFields }: {
  table: string; title: string; note?: string; fields: F[]; items: any[]; heading: (i: any) => string; sub: (i: any) => string; extraFields?: F[];
}) {
  const all = extraFields ? [...extraFields, ...fields] : fields;
  return (
    <>
      <Card title={`Add: ${title}`} note={note}>
        <form action={saveItem} className="grid sm:grid-cols-2 gap-5">
          <input type="hidden" name="_table" value={table} />
          {all.map((f) => <FieldBy key={f.name} f={f} />)}
          <div className="sm:col-span-2"><Save>Add</Save></div>
        </form>
      </Card>

      <Card title={title} delay={0.06} note={items.length ? `${items.length} total. Kisi par click karein edit karne ke liye.` : "Abhi kuch nahi. Upar se add karein."}>
        <div className="space-y-3">
          {items.map((it) => (
            <details key={it.id} className="adm-soft group">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer">
                <span className="min-w-0">
                  <span className="block font-semibold text-lg truncate">{heading(it)}</span>
                  <span className="block adm-mono text-xs adm-dim truncate mt-0.5">{sub(it)}</span>
                </span>
                <span className="flex items-center gap-3 shrink-0">
                  <span className="adm-count">#{it.order ?? 0}</span>
                  <ChevronDown size={18} className="adm-dim transition-transform duration-300 group-open:rotate-180" />
                </span>
              </summary>
              <form action={saveItem} className="grid sm:grid-cols-2 gap-5 px-5 pb-6 pt-2">
                <input type="hidden" name="_table" value={table} />
                <input type="hidden" name="id" value={it.id} />
                {all.map((f) => <FieldBy key={f.name} f={f} value={it[f.name]} />)}
                <div className="sm:col-span-2 flex items-center gap-2"><Save>Save changes</Save><DeleteButton action={deleteItem} message={`Delete "${heading(it)}"?`} /></div>
              </form>
            </details>
          ))}
        </div>
      </Card>
    </>
  );
}

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string }> }) {
  await requireAuth();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.id === sp.tab) ? (sp.tab as string) : "profile";

  const [[profile], education, skills, projects, businesses, products, gallery, messages] = await Promise.all([
    rows("SELECT * FROM Profile LIMIT 1"),
    rows("SELECT * FROM Education ORDER BY `order`, id"),
    rows("SELECT * FROM Skill ORDER BY category, `order`, id"),
    rows("SELECT * FROM Project ORDER BY `order`, id"),
    rows("SELECT * FROM Business ORDER BY `order`, id LIMIT 2"),
    rows("SELECT * FROM Product ORDER BY business_id, `order`, id"),
    rows("SELECT * FROM Gallery ORDER BY `order`, id DESC"),
    rows("SELECT * FROM Message ORDER BY id DESC LIMIT 100"),
  ]);
  const counts: Record<string, number> = { social: PLATFORMS.filter((p) => profile?.[p.key]).length, education: education.length, skills: skills.length, projects: projects.length, businesses: products.length, gallery: gallery.length, messages: messages.length };
  const bizName = (id: number) => businesses.find((b) => b.id === id)?.name ?? "Business";
  const current = TABS.find((t) => t.id === tab)!;
  const photo = profile?.image || "/profile.webp";

  return (
    <div className="min-h-screen p-3 md:p-5 md:grid md:grid-cols-[17.5rem_1fr] gap-5">
      {sp.saved && (
        <div role="status" className="adm-toast adm-glass !rounded-full px-6 py-3 font-medium flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[color:var(--a-peach)] shadow-[0_0_12px_rgba(242,200,148,.9)]" /> Saved. Site is updated.
        </div>
      )}

      {/* Sidebar */}
      <aside className="adm-glass md:sticky md:top-5 md:h-[calc(100vh-2.5rem)] flex md:flex-col mb-4 md:mb-0 !rounded-[26px]">
        <div className="hidden md:flex items-center gap-3 px-6 pt-7 pb-5">
          <div className="relative w-11 h-11 rounded-full overflow-hidden bg-gradient-to-b from-[#4b46d9] to-[#1e2570] ring-1 ring-white/25 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover object-bottom" />
          </div>
          <div className="min-w-0">
            <p className="pf-display font-bold leading-tight truncate">{profile?.name || "Portfolio"}</p>
            <p className="adm-mono text-xs adm-dim">admin</p>
          </div>
        </div>

        <nav className="flex md:flex-col gap-1 p-2 md:px-3 overflow-x-auto adm-scroll flex-1" aria-label="Sections">
          {TABS.map((t) => (
            <Link key={t.id} href={`/admin?tab=${t.id}`} aria-current={t.id === tab ? "page" : undefined} className="adm-nav">
              <span className="flex items-center gap-3"><span className="adm-dot hidden md:block" /><t.icon size={18} />{t.label}</span>
              {counts[t.id] !== undefined && <span className="adm-count">{counts[t.id]}</span>}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block p-3 border-t border-white/10">
          <Link href="/" target="_blank" className="adm-nav"><span className="flex items-center gap-3"><ExternalLink size={18} /> View live site</span></Link>
          <form action={logout}><button className="adm-nav w-full"><span className="flex items-center gap-3"><LogOut size={18} /> Log out</span></button></form>
          <p className="adm-mono text-[11px] adm-dim px-4 pt-3 pb-1">session · 7d</p>
        </div>
      </aside>

      {/* Main */}
      <main className="max-w-4xl w-full pb-10">
        <header className="flex items-end justify-between gap-4 px-1 md:px-2 mb-7 pt-2 md:pt-4">
          <div>
            <p className="adm-mono text-xs adm-dim">~/admin/{tab}</p>
            <h1 className="pf-display font-extrabold text-4xl md:text-6xl mt-1">{current.label}</h1>
          </div>
          <div className="md:hidden flex gap-2">
            <Link href="/" target="_blank" className="adm-btn adm-btn-ghost !px-4 !py-2.5 !text-sm">Site</Link>
            <form action={logout}><button className="adm-btn adm-btn-ghost !px-4 !py-2.5 !text-sm">Log out</button></form>
          </div>
        </header>

        <div className="space-y-5">
          {tab === "profile" && (
            <Card title="Your details" note="Hero, About aur footer mein dikhta hai.">
              <form action={updateProfile} className="grid sm:grid-cols-2 gap-5">
                <Field label="Full name" name="name" defaultValue={profile?.name} required />
                <Field label="Role" name="role" defaultValue={profile?.role} placeholder="Full-stack developer & data scientist" />
                <Field label="Email" name="email" defaultValue={profile?.email} />
                <Field label="Location" name="location" defaultValue={profile?.location} placeholder="Karachi, Pakistan" />
                <Field label="Tagline" name="tagline" kind="area" wide defaultValue={profile?.tagline} hint="Hero mein roles ke neeche. Ek ya do line." />
                <Field label="About paragraph" name="bio" kind="area" wide defaultValue={profile?.bio} hint="'Who is ...?' section ka paragraph." />
                <div className="sm:col-span-2 flex items-center gap-5 adm-soft p-4">
                  <div className="relative w-24 h-28 rounded-2xl overflow-hidden shrink-0 bg-gradient-to-b from-[#4b46d9] to-[#1e2570] ring-1 ring-white/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo} alt="Current photo" className="absolute inset-0 w-full h-full object-cover object-bottom" />
                  </div>
                  <div className="flex-1"><Field label="Photo path" name="image" defaultValue={profile?.image} placeholder="/profile.webp" hint="File ko public/ folder mein rakhein, yahan uska path likhein." /></div>
                </div>
                <div className="sm:col-span-2"><Save>Save profile</Save></div>
              </form>
            </Card>
          )}

          {tab === "social" && (
            <Card title="Where people can find you" note="Khaali field site par nahi dikhegi. https:// khud lag jata hai.">
              <form action={updateSocials} className="grid sm:grid-cols-2 gap-5">
                {PLATFORMS.map((p) => {
                  const on = !!profile?.[p.key];
                  return (
                    <div key={p.key} className="adm-soft p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="flex items-center gap-2.5 font-semibold"><SocialIcon name={p.key} size={18} />{p.label}</span>
                        <span className={`adm-mono text-[11px] flex items-center gap-1.5 ${on ? "text-[color:var(--a-peach)]" : "adm-dim"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${on ? "bg-[color:var(--a-peach)] shadow-[0_0_8px_rgba(242,200,148,.8)]" : "bg-white/25"}`} />{on ? "live" : "empty"}
                        </span>
                      </div>
                      <input name={p.key} defaultValue={profile?.[p.key] ?? ""} placeholder={p.placeholder} aria-label={p.label} className="adm-input" />
                    </div>
                  );
                })}
                <div className="sm:col-span-2"><Save>Save links</Save></div>
              </form>
            </Card>
          )}

          {tab === "education" && (
            <Collection 
              table="Education" 
              title="Education & courses" 
              note="School/college wali entries 'Education' mein, courses 'Course / training' mein." 
              fields={EDU} 
              items={education} 
              heading={(i) => i.title} 
              sub={(i) => i.type + " · " + (i.detail ?? "") + " " + (i.period ?? "")} 
            />
          )}
          
          
          {tab === "skills" && <Collection table="Skill" title="Skills" fields={SKILL} items={skills} heading={(i) => i.name} sub={(i) => i.category} />}
          {tab === "projects" && <Collection table="Project" title="Projects" fields={PROJECT} items={projects} heading={(i) => i.title} sub={(i) => `${i.category ?? "web"} · ${i.tech}`} />}
          {tab === "gallery" && <Collection table="Gallery" title="Gallery" note="Nayi photo ya video add karte hi carousel mein aa jati hai." fields={GALLERY} items={gallery} heading={(i) => i.caption || i.src} sub={(i) => `${i.type} · ${i.src}`} />}

          {tab === "businesses" && (
            <>
              {businesses.map((b, i) => (
                <Card key={b.id} delay={i * 0.06} title={`Business ${i + 1}`} note="Feed link do to products live store se khud aate rahenge (har 5 min).">
                  <form action={updateBusiness} className="grid sm:grid-cols-2 gap-5">
                    <input type="hidden" name="id" value={b.id} />
                    <Field label="Business name" name="name" defaultValue={b.name} required />
                    <Field label="Store / website" name="url" defaultValue={b.url} placeholder="https://" />
                    <Field label="Tagline" name="tagline" wide defaultValue={b.tagline} />
                    <Field label="Live products feed" name="feed_url" wide defaultValue={b.feed_url} placeholder="https://yourstore.com/feed/latest-products"
                      hint="Laravel: /feed/latest-products · Shopify: /products.json?limit=8 · WooCommerce: /wp-json/wc/store/v1/products?per_page=8" />
                    <div className="sm:col-span-2"><Save>Save business</Save></div>
                  </form>
                </Card>
              ))}
              {businesses.length === 0 && <Card title="No businesses yet"><p className="adm-dim">admin-migration.sql chalayein, wo 2 businesses bana deta hai.</p></Card>}
              <Collection table="Product" title="Manual products" note="Feed na ho (ya band ho jaye) to ye dikhte hain. Har business ke pehle 4."
                extraFields={[{ name: "business_id", label: "Business", kind: "select", options: businesses.map((b) => [String(b.id), b.name]) as [string, string][] }]}
                fields={[{ name: "name", label: "Product name", required: true }, { name: "price", label: "Price", placeholder: "Rs 2,499" }, { name: "image", label: "Image", placeholder: "/products/item1.jpg or https://...", wide: true }, { name: "url", label: "Product link", wide: true }, ORDER]}
                items={products} heading={(i) => i.name} sub={(i) => `${bizName(i.business_id)} · ${i.price ?? ""}`} />
            </>
          )}

          {tab === "messages" && (
            <Card title="Contact form messages" note={messages.length ? `${messages.length} message${messages.length > 1 ? "s" : ""}, naye pehle.` : "Abhi koi message nahi aaya."}>
              <div className="space-y-3">
                {messages.map((m) => (
                  <article key={m.id} className="adm-soft p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5b4bdb] to-[#d9577a] flex items-center justify-center font-bold shrink-0">{String(m.name)[0]?.toUpperCase()}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-lg leading-tight">{m.name}</p>
                        <p className="adm-mono text-xs adm-dim mt-1 break-all"><a href={`mailto:${m.email}`} className="hover:text-white underline underline-offset-4 decoration-white/20">{m.email}</a> · {new Date(m.created_at).toLocaleString()}</p>
                        <p className="mt-4 whitespace-pre-wrap leading-relaxed text-white/90">{m.message}</p>
                      </div>
                      <form action={deleteItem}>
                        <input type="hidden" name="_table" value="Message" /><input type="hidden" name="id" value={m.id} />
                        <DeleteButton action={deleteItem} message="Delete this message?" />
                      </form>
                    </div>
                  </article>
                ))}
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
