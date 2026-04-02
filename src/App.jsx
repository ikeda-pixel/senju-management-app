
import React, { useMemo, useState } from 'react';
import {
  Building2, Car, LayoutDashboard, Home, Users, Settings, Search, Menu, X,
  Phone, CalendarDays, ArrowRightLeft, Plus, CheckCircle2, Clock3, CircleDashed
} from 'lucide-react';
import { TODAY, initialPeople, initialRooms, initialRoomContracts, initialParkingSpots, initialParkingContracts } from './data';

const PASSWORD = 'senju1010';

const CUSTOM_TARGETS = [
  { value: 'person', label: '契約者' },
  { value: 'roomContract', label: '部屋契約' },
  { value: 'parkingContract', label: '駐車場契約' },
];

function yen(v) {
  if (v === '' || v == null) return '-';
  return `${Number(v).toLocaleString()}円`;
}
function compareDate(a, b) {
  return String(a || '').localeCompare(String(b || ''));
}
function byId(list, id) {
  return list.find((x) => x.id === id);
}
function statusClass(code) {
  return {
    occupied: 'st green',
    moving_out: 'st orange',
    reserved: 'st blue',
    vacant: 'st gray',
    ended: 'st gray',
  }[code] || 'st gray';
}
function roomStatusLabel(code) {
  return {
    occupied: '入居中',
    moving_out: '退去予定',
    reserved: '入居決定（開始待ち）',
    vacant: '空室',
    ended: '終了',
  }[code] || code;
}
function parkingStatusLabel(code) {
  return {
    occupied: '契約中',
    moving_out: '解約予定',
    reserved: '契約決定（開始待ち）',
    vacant: '空き',
    ended: '終了',
  }[code] || code;
}
function deriveRoomStatus(room, contracts) {
  const list = contracts.filter((c) => c.roomId === room.id);
  const current = list.find((c) => c.status === 'occupied' || c.status === 'moving_out');
  const next = list.filter((c) => c.status === 'reserved').sort((a,b)=>compareDate(a.startDate,b.startDate))[0];
  if (current?.status === 'moving_out') return { code: 'moving_out', current, next };
  if (current?.status === 'occupied') return { code: 'occupied', current, next };
  if (next) return { code: 'reserved', current: null, next };
  return { code: 'vacant', current: null, next: null };
}
function deriveParkingStatus(spot, contracts) {
  const list = contracts.filter((c) => c.parkingSpotId === spot.id);
  const current = list.find((c) => c.status === 'occupied' || c.status === 'moving_out');
  const next = list.filter((c) => c.status === 'reserved').sort((a,b)=>compareDate(a.startDate,b.startDate))[0];
  if (current?.status === 'moving_out') return { code: 'moving_out', current, next };
  if (current?.status === 'occupied') return { code: 'occupied', current, next };
  if (next) return { code: 'reserved', current: null, next };
  return { code: 'vacant', current: null, next: null };
}

function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo-circle"><Building2 size={28} /></div>
        <h1>千寿 管理アプリ</h1>
        <p>ログインして管理画面を開いてください</p>
        <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="パスワード" />
        <button onClick={()=>onLogin(password)}>ログイン</button>
      </div>
    </div>
  );
}

function Sidebar({ active, setActive, close, pending }) {
  const items = [
    ['dashboard', 'ダッシュボード', <LayoutDashboard size={18}/>],
    ['rooms', '部屋管理', <Home size={18}/>],
    ['parking', '駐車場管理', <Car size={18}/>],
    ['people', '契約者一覧', <Users size={18}/>],
    ['settings', '追加項目設定', <Settings size={18}/>],
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div>
          <div className="app-title">千寿 管理アプリ</div>
          <div className="app-sub">Vercel / React版</div>
        </div>
        <button className="icon-btn mobile-only" onClick={close}><X size={18} /></button>
      </div>
      <div className="nav-list">
        {items.map(([key, label, icon]) => (
          <button key={key} className={`nav-btn ${active===key?'active':''}`} onClick={()=>{setActive(key); close();}}>
            <span>{icon}{label}</span>
            {key==='rooms' && pending ? <span className="badge">{pending}</span> : null}
          </button>
        ))}
      </div>
    </aside>
  );
}

function StatCard({ title, value, subtitle, icon }) {
  return (
    <div className="card stat">
      <div className="row between">
        <div className="muted">{title}</div>
        {icon}
      </div>
      <div className="big">{value}</div>
      <div className="tiny muted">{subtitle}</div>
    </div>
  );
}

function Dashboard({ rooms, roomContracts, people, parkingSpots, parkingContracts }) {
  const roomStates = rooms.map((room) => ({ room, ...deriveRoomStatus(room, roomContracts) }));
  const parkingStates = parkingSpots.map((spot) => ({ spot, ...deriveParkingStatus(spot, parkingContracts) }));
  const stats = {
    totalRooms: rooms.length,
    occupiedRooms: roomStates.filter((r) => r.code === 'occupied' || r.code === 'moving_out').length,
    movingOutRooms: roomStates.filter((r) => r.code === 'moving_out').length,
    vacantRooms: roomStates.filter((r) => r.code === 'vacant').length,
    reservedRooms: roomStates.filter((r) => r.code === 'reserved').length,
    parkingOccupied: parkingStates.filter((p) => p.code === 'occupied' || p.code === 'moving_out').length,
    parkingVacant: parkingStates.filter((p) => p.code === 'vacant').length,
  };
  const movingOut = roomStates.filter((r) => r.code === 'moving_out').sort((a,b)=>compareDate(a.current?.plannedMoveOutDate,b.current?.plannedMoveOutDate));
  return (
    <div className="stack">
      <div className="grid stats-grid">
        <StatCard title="総戸数" value={stats.totalRooms} subtitle="管理対象" icon={<Building2 className="blue" />} />
        <StatCard title="入居中" value={stats.occupiedRooms} subtitle="退去予定含む" icon={<Home className="green" />} />
        <StatCard title="空室" value={stats.vacantRooms} subtitle="現在空き" icon={<CircleDashed className="gray" />} />
        <StatCard title="入居決定" value={stats.reservedRooms} subtitle="開始待ち" icon={<CheckCircle2 className="blue" />} />
        <StatCard title="退去予定" value={stats.movingOutRooms} subtitle="要フォロー" icon={<Clock3 className="orange" />} />
        <StatCard title="駐車場契約中" value={stats.parkingOccupied} subtitle="解約予定含む" icon={<Car className="purple" />} />
        <StatCard title="駐車場空き" value={stats.parkingVacant} subtitle="募集中" icon={<Car className="gray" />} />
        <StatCard title="基準日" value={TODAY} subtitle="表示判定用" icon={<CalendarDays className="blue" />} />
      </div>
      <div className="grid cols-3">
        <section className="card">
          <div className="section-title"><ArrowRightLeft size={16} className="orange" />直近の退去予定</div>
          <div className="stack small-gap">
            {movingOut.length ? movingOut.slice(0,6).map(({room,current,next})=>(
              <div className="mini orange-box" key={room.id}>
                <div className="row between">
                  <div><b>{room.roomNo}号室</b><div className="small">{byId(people,current.personId)?.name}</div></div>
                  <div className="right small"><div>退去予定</div><b>{current.plannedMoveOutDate || '-'}</b></div>
                </div>
                {next ? <div className="tiny blue mt8">次回入居: {byId(people,next.personId)?.name}（{next.startDate}）</div> : null}
              </div>
            )) : <div className="muted">退去予定はありません</div>}
          </div>
        </section>
        <section className="card">
          <div className="section-title"><CalendarDays size={16} className="blue" />次回入居予定</div>
          <div className="stack small-gap">
            {roomContracts.filter(c=>c.status==='reserved').sort((a,b)=>compareDate(a.startDate,b.startDate)).slice(0,6).map((c)=>(
              <div className="mini blue-box" key={c.id}>
                <b>{byId(rooms,c.roomId)?.roomNo}号室</b>
                <div className="small">{byId(people,c.personId)?.name}</div>
                <div className="tiny mt8">入居予定日: {c.startDate || '-'}</div>
              </div>
            ))}
            {!roomContracts.some(c=>c.status==='reserved') ? <div className="muted">次回入居予定はありません</div> : null}
          </div>
        </section>
        <section className="card">
          <div className="section-title"><Car size={16} className="purple" />駐車場の空き</div>
          <div className="stack small-gap">
            {parkingStates.filter(p=>p.code==='vacant').slice(0,8).map(({spot})=>(
              <div className="mini gray-box" key={spot.id}>
                <b>{spot.spotNo}</b>
                <div className="small">{spot.parkingGroup}</div>
              </div>
            ))}
            {!parkingStates.some(p=>p.code==='vacant') ? <div className="muted">現在、空きなし</div> : null}
          </div>
        </section>
      </div>
    </div>
  );
}

function RoomsView({ rooms, roomContracts, parkingContracts, parkingSpots, people, search, openRoom, openRoomContract }) {
  const filtered = rooms.filter((room)=>{
    const s=deriveRoomStatus(room, roomContracts);
    const names=[byId(people,s.current?.personId)?.name||'', byId(people,s.next?.personId)?.name||''].join(' ');
    return !search || room.roomNo.includes(search) || names.includes(search);
  }).sort((a,b)=>a.sort-b.sort);
  return (
    <div className="stack">
      <div className="actions"><button onClick={()=>openRoom(null)}><Plus size={16}/>部屋追加</button><button className="primary" onClick={()=>openRoomContract(null)}><Plus size={16}/>部屋契約追加</button></div>
      <div className="grid cols-2">
        {filtered.map((room)=>{
          const state=deriveRoomStatus(room, roomContracts);
          const current=state.current ? byId(people,state.current.personId) : null;
          const next=state.next ? byId(people,state.next.personId) : null;
          const parking = parkingContracts.filter((pc)=>{
            if (state.current && pc.personId===state.current.personId && pc.status!=='ended') return true;
            if (state.next && pc.personId===state.next.personId && pc.status==='reserved') return true;
            return false;
          });
          return (
            <div className="card" key={room.id}>
              <div className="row between top">
                <div><div className="title">{room.roomNo}号室</div><div className="tiny muted">{room.building}</div></div>
                <span className={statusClass(state.code)}>{roomStatusLabel(state.code)}</span>
              </div>
              <div className="grid cols-2 mt16">
                <div className="soft-box">
                  <div className="tiny muted">現在契約</div>
                  {state.current ? <>
                    <div className="strong">{current?.name}</div>
                    <div className="small row gap"><Phone size={13}/>{current?.phone || '-'}</div>
                    <div className="small">家賃: {yen(state.current.rent)}</div>
                    <div className="small">保証金: {yen(state.current.deposit)}</div>
                    <div className="small">入居日: {state.current.startDate || '-'}</div>
                    <div className="small">退去予定日: {state.current.plannedMoveOutDate || '-'}</div>
                    <div className="small">立会日: {state.current.inspectionDate || '-'}</div>
                    <button className="subtle mt12" onClick={()=>openRoomContract(state.current)}>現在契約を編集</button>
                  </> : <div className="muted">現在契約なし</div>}
                </div>
                <div className="soft-box blue-tint">
                  <div className="tiny muted">次回契約</div>
                  {state.next ? <>
                    <div className="strong">{next?.name}</div>
                    <div className="small row gap"><Phone size={13}/>{next?.phone || '-'}</div>
                    <div className="small">家賃: {yen(state.next.rent)}</div>
                    <div className="small">入居予定日: {state.next.startDate || '-'}</div>
                    <button className="subtle mt12" onClick={()=>openRoomContract(state.next)}>次回契約を編集</button>
                  </> : <div className="muted">次回契約なし</div>}
                </div>
              </div>
              <div className="soft-box purple-tint mt16">
                <div className="tiny muted">駐車場紐づけ</div>
                {parking.length ? <div className="tags">
                  {parking.map((pc)=><span key={pc.id} className="tag">🚗 {byId(parkingSpots,pc.parkingSpotId)?.spotNo}</span>)}
                </div> : <div className="muted">駐車場契約なし</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ParkingView({ parkingSpots, parkingContracts, people, rooms, search, openSpot, openContract }) {
  const [group, setGroup] = useState('マンション1F駐車場');
  const groups = [...new Set(parkingSpots.map(s=>s.parkingGroup))];
  const filtered = parkingSpots.filter((spot)=>{
    const s=deriveParkingStatus(spot, parkingContracts);
    const name=byId(people, s.current?.personId || s.next?.personId)?.name || '';
    return spot.parkingGroup===group && (!search || spot.spotNo.includes(search) || name.includes(search));
  });
  return (
    <div className="stack">
      <div className="row between wrap">
        <div className="tabs">{groups.map(g=><button key={g} className={`tab ${group===g?'on':''}`} onClick={()=>setGroup(g)}>{g}</button>)}</div>
        <div className="actions"><button onClick={()=>openSpot(null)}><Plus size={16}/>区画追加</button><button className="primary" onClick={()=>openContract(null)}><Plus size={16}/>駐車場契約追加</button></div>
      </div>
      <div className="grid cols-2">
        {filtered.map((spot)=>{
          const s=deriveParkingStatus(spot, parkingContracts);
          return (
            <div className="card" key={spot.id}>
              <div className="row between top">
                <div><div className="title">{spot.spotNo}</div><div className="tiny muted">{spot.parkingGroup}</div></div>
                <span className={statusClass(s.code)}>{parkingStatusLabel(s.code)}</span>
              </div>
              <div className="grid cols-2 mt16">
                <div className="soft-box">
                  <div className="tiny muted">現在契約</div>
                  {s.current ? <>
                    <div className="strong">{byId(people,s.current.personId)?.name}</div>
                    <div className="small">部屋: {byId(rooms,s.current.roomId)?.roomNo || '-'}</div>
                    <div className="small">料金: {yen(s.current.monthlyFee)}</div>
                    <div className="small">開始日: {s.current.startDate || '-'}</div>
                    <div className="small">解約予定日: {s.current.plannedEndDate || '-'}</div>
                    <button className="subtle mt12" onClick={()=>openContract(s.current)}>現在契約を編集</button>
                  </> : <div className="muted">現在契約なし</div>}
                </div>
                <div className="soft-box blue-tint">
                  <div className="tiny muted">次回契約</div>
                  {s.next ? <>
                    <div className="strong">{byId(people,s.next.personId)?.name}</div>
                    <div className="small">部屋: {byId(rooms,s.next.roomId)?.roomNo || '-'}</div>
                    <div className="small">料金: {yen(s.next.monthlyFee)}</div>
                    <div className="small">開始日: {s.next.startDate || '-'}</div>
                    <button className="subtle mt12" onClick={()=>openContract(s.next)}>次回契約を編集</button>
                  </> : <div className="muted">次回契約なし</div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PeopleView({ people, roomContracts, parkingContracts, rooms, parkingSpots, search, openPerson }) {
  const filtered = people.filter((p)=>!search || p.name.includes(search) || p.phone.includes(search));
  return (
    <div className="stack">
      <div className="actions"><button className="primary" onClick={()=>openPerson(null)}><Plus size={16}/>契約者追加</button></div>
      <div className="grid cols-2">
        {filtered.map((person)=>{
          const roomCurrent = roomContracts.find(c=>c.personId===person.id && (c.status==='occupied' || c.status==='moving_out'));
          const roomNext = roomContracts.find(c=>c.personId===person.id && c.status==='reserved');
          const parking = parkingContracts.filter(c=>c.personId===person.id && c.status!=='ended');
          return (
            <div className="card" key={person.id}>
              <div className="row between top">
                <div><div className="title">{person.name}</div><div className="small row gap"><Phone size={13}/>{person.phone || '-'}</div></div>
                <button className="subtle" onClick={()=>openPerson(person)}>編集</button>
              </div>
              <div className="grid cols-2 mt16">
                <div className="soft-box">
                  <div className="tiny muted">住戸</div>
                  <div className="small">現在: {roomCurrent ? `${byId(rooms,roomCurrent.roomId)?.roomNo}号室` : '-'}</div>
                  <div className="small">次回: {roomNext ? `${byId(rooms,roomNext.roomId)?.roomNo}号室 (${roomNext.startDate})` : '-'}</div>
                </div>
                <div className="soft-box purple-tint">
                  <div className="tiny muted">駐車場</div>
                  {parking.length ? <div className="tags">{parking.map(pc=><span key={pc.id} className="tag">{byId(parkingSpots,pc.parkingSpotId)?.spotNo}</span>)}</div> : <div className="muted">契約なし</div>}
                </div>
              </div>
              <div className="mt16">
                <div className="tiny muted">追加項目</div>
                <div className="tags mt8">
                  {Object.entries(person.customFields || {}).filter(([,v])=>String(v??'')!=='').map(([k,v])=><span key={k} className="tag">{k}: {String(v)}</span>)}
                  {!Object.entries(person.customFields || {}).filter(([,v])=>String(v??'')!=='').length ? <span className="muted">追加項目なし</span> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SettingsView({ defs, addDef }) {
  const [target, setTarget] = useState('person');
  const [label, setLabel] = useState('');
  return (
    <div className="stack">
      <div className="card">
        <div className="title">追加項目設定</div>
        <div className="grid cols-3 mt16">
          <select value={target} onChange={(e)=>setTarget(e.target.value)}>
            {CUSTOM_TARGETS.map((t)=><option value={t.value} key={t.value}>{t.label}</option>)}
          </select>
          <input value={label} onChange={(e)=>setLabel(e.target.value)} placeholder="例: 住所 / 緊急連絡先 / 車種" />
          <button className="primary" onClick={()=>{ if(label.trim()){ addDef(target,label.trim()); setLabel(''); }}}>追加項目を登録</button>
        </div>
        <div className="tiny muted mt12">後から必要な項目を増やせます。例: 契約者の住所、部屋契約の立会担当、駐車場契約の車種など。</div>
      </div>
      <div className="grid cols-3">
        {CUSTOM_TARGETS.map((t)=>(
          <div className="card" key={t.value}>
            <div className="title small-title">{t.label} の追加項目</div>
            <div className="tags mt12">
              {(defs[t.value] || []).map((v)=><span key={v} className="tag">{v}</span>)}
              {!(defs[t.value] || []).length ? <span className="muted">未登録</span> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <b>{title}</b>
          <button className="icon-btn" onClick={onClose}><X size={18}/></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
function PersonForm({ item, defs, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:'', name:'', phone:'', memo:'', customFields:{} });
  return <Modal title={item?'契約者編集':'契約者追加'} onClose={onClose}>
    <div className="grid cols-2">
      <input placeholder="氏名" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})}/>
      <input placeholder="電話番号" value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})}/>
      <textarea className="span-2" rows="3" placeholder="メモ" value={form.memo} onChange={(e)=>setForm({...form,memo:e.target.value})}/>
    </div>
    {!!defs.person?.length && <div className="mt16">
      <div className="tiny muted mb8">追加項目</div>
      <div className="grid cols-2">
        {defs.person.map((f)=><input key={f} placeholder={f} value={form.customFields?.[f] || ''} onChange={(e)=>setForm({...form, customFields:{...(form.customFields||{}), [f]: e.target.value}})} />)}
      </div>
    </div>}
    <div className="actions mt16"><button onClick={onClose}>キャンセル</button><button className="primary" onClick={()=>onSave({...form, id: form.id || `p_${Date.now()}`})}>保存</button></div>
  </Modal>;
}
function RoomForm({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:'', roomNo:'', building:'ワンルーム千寿', sort:'', notes:'' });
  return <Modal title={item?'部屋編集':'部屋追加'} onClose={onClose}>
    <div className="grid cols-2">
      <input placeholder="部屋番号" value={form.roomNo} onChange={(e)=>setForm({...form,roomNo:e.target.value})}/>
      <input placeholder="建物名" value={form.building} onChange={(e)=>setForm({...form,building:e.target.value})}/>
      <input placeholder="表示順" value={form.sort} onChange={(e)=>setForm({...form,sort:e.target.value})}/>
      <input placeholder="備考" value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})}/>
    </div>
    <div className="actions mt16"><button onClick={onClose}>キャンセル</button><button className="primary" onClick={()=>onSave({...form,id: form.id || `r${Date.now()}`, sort: Number(form.sort) || 0})}>保存</button></div>
  </Modal>;
}
function RoomContractForm({ item, rooms, people, defs, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:'', roomId: rooms[0]?.id || '', personId: people[0]?.id || '', startDate:'', plannedMoveOutDate:'', actualMoveOutDate:'', inspectionDate:'', keyReturnDate:'', rent:'', deposit:'', status:'occupied', memo:'', customFields:{} });
  return <Modal title={item?'部屋契約編集':'部屋契約追加'} onClose={onClose}>
    <div className="grid cols-2">
      <select value={form.roomId} onChange={(e)=>setForm({...form,roomId:e.target.value})}>{rooms.map(r=><option key={r.id} value={r.id}>{r.roomNo}号室</option>)}</select>
      <select value={form.personId} onChange={(e)=>setForm({...form,personId:e.target.value})}>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <input type="date" value={form.startDate} onChange={(e)=>setForm({...form,startDate:e.target.value})}/>
      <select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}>
        <option value="occupied">入居中</option>
        <option value="moving_out">退去予定</option>
        <option value="reserved">入居決定（開始待ち）</option>
        <option value="ended">終了</option>
      </select>
      <input type="date" value={form.plannedMoveOutDate} onChange={(e)=>setForm({...form,plannedMoveOutDate:e.target.value})}/>
      <input type="date" value={form.actualMoveOutDate} onChange={(e)=>setForm({...form,actualMoveOutDate:e.target.value})}/>
      <input type="date" value={form.inspectionDate} onChange={(e)=>setForm({...form,inspectionDate:e.target.value})}/>
      <input type="date" value={form.keyReturnDate} onChange={(e)=>setForm({...form,keyReturnDate:e.target.value})}/>
      <input placeholder="家賃" value={form.rent} onChange={(e)=>setForm({...form,rent:e.target.value})}/>
      <input placeholder="保証金" value={form.deposit} onChange={(e)=>setForm({...form,deposit:e.target.value})}/>
      <textarea className="span-2" rows="3" placeholder="メモ" value={form.memo} onChange={(e)=>setForm({...form,memo:e.target.value})}/>
    </div>
    {!!defs.roomContract?.length && <div className="mt16">
      <div className="tiny muted mb8">追加項目</div>
      <div className="grid cols-2">
        {defs.roomContract.map((f)=><input key={f} placeholder={f} value={form.customFields?.[f] || ''} onChange={(e)=>setForm({...form, customFields:{...(form.customFields||{}), [f]: e.target.value}})} />)}
      </div>
    </div>}
    <div className="actions mt16"><button onClick={onClose}>キャンセル</button><button className="primary" onClick={()=>onSave({...form,id: form.id || `rc_${Date.now()}`, rent:Number(form.rent)||0, deposit:Number(form.deposit)||0})}>保存</button></div>
  </Modal>;
}
function ParkingSpotForm({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:'', parkingGroup:'マンション1F駐車場', spotNo:'', monthlyDefault:'', notes:'' });
  return <Modal title={item?'駐車場区画編集':'駐車場区画追加'} onClose={onClose}>
    <div className="grid cols-2">
      <select value={form.parkingGroup} onChange={(e)=>setForm({...form,parkingGroup:e.target.value})}>
        <option value="マンション1F駐車場">マンション1F駐車場</option>
        <option value="千寿モータープール">千寿モータープール</option>
      </select>
      <input placeholder="区画番号" value={form.spotNo} onChange={(e)=>setForm({...form,spotNo:e.target.value})}/>
      <input placeholder="標準月額" value={form.monthlyDefault} onChange={(e)=>setForm({...form,monthlyDefault:e.target.value})}/>
      <input placeholder="備考" value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})}/>
    </div>
    <div className="actions mt16"><button onClick={onClose}>キャンセル</button><button className="primary" onClick={()=>onSave({...form,id: form.id || `ps_${Date.now()}`, monthlyDefault:Number(form.monthlyDefault)||0})}>保存</button></div>
  </Modal>;
}
function ParkingContractForm({ item, spots, people, rooms, defs, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:'', parkingSpotId: spots[0]?.id || '', personId: people[0]?.id || '', roomId: rooms[0]?.id || '', startDate:'', plannedEndDate:'', actualEndDate:'', monthlyFee:'', status:'occupied', memo:'', customFields:{} });
  return <Modal title={item?'駐車場契約編集':'駐車場契約追加'} onClose={onClose}>
    <div className="grid cols-2">
      <select value={form.parkingSpotId} onChange={(e)=>setForm({...form,parkingSpotId:e.target.value})}>{spots.map(s=><option key={s.id} value={s.id}>{s.parkingGroup} / {s.spotNo}</option>)}</select>
      <select value={form.personId} onChange={(e)=>setForm({...form,personId:e.target.value})}>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <select value={form.roomId} onChange={(e)=>setForm({...form,roomId:e.target.value})}>
        <option value="">部屋未紐づけ</option>
        {rooms.map(r=><option key={r.id} value={r.id}>{r.roomNo}号室</option>)}
      </select>
      <select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}>
        <option value="occupied">契約中</option>
        <option value="moving_out">解約予定</option>
        <option value="reserved">契約決定（開始待ち）</option>
        <option value="ended">終了</option>
      </select>
      <input type="date" value={form.startDate} onChange={(e)=>setForm({...form,startDate:e.target.value})}/>
      <input type="date" value={form.plannedEndDate} onChange={(e)=>setForm({...form,plannedEndDate:e.target.value})}/>
      <input type="date" value={form.actualEndDate} onChange={(e)=>setForm({...form,actualEndDate:e.target.value})}/>
      <input placeholder="月額料金" value={form.monthlyFee} onChange={(e)=>setForm({...form,monthlyFee:e.target.value})}/>
      <textarea className="span-2" rows="3" placeholder="メモ" value={form.memo} onChange={(e)=>setForm({...form,memo:e.target.value})}/>
    </div>
    {!!defs.parkingContract?.length && <div className="mt16">
      <div className="tiny muted mb8">追加項目</div>
      <div className="grid cols-2">
        {defs.parkingContract.map((f)=><input key={f} placeholder={f} value={form.customFields?.[f] || ''} onChange={(e)=>setForm({...form, customFields:{...(form.customFields||{}), [f]: e.target.value}})} />)}
      </div>
    </div>}
    <div className="actions mt16"><button onClick={onClose}>キャンセル</button><button className="primary" onClick={()=>onSave({...form,id: form.id || `pc_${Date.now()}`, monthlyFee:Number(form.monthlyFee)||0})}>保存</button></div>
  </Modal>;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState('dashboard');
  const [search, setSearch] = useState('');

  const [people, setPeople] = useState(initialPeople);
  const [rooms, setRooms] = useState(initialRooms);
  const [roomContracts, setRoomContracts] = useState(initialRoomContracts);
  const [parkingSpots, setParkingSpots] = useState(initialParkingSpots);
  const [parkingContracts, setParkingContracts] = useState(initialParkingContracts);
  const [defs, setDefs] = useState({
    person: ['住所'],
    roomContract: ['立会担当', '契約書状況'],
    parkingContract: ['車種'],
  });
  const [modal, setModal] = useState(null);

  const pending = roomContracts.filter((c)=>c.status==='moving_out').length;

  const upsert = (setter) => (item) => {
    setter((prev)=> prev.some((x)=>x.id===item.id) ? prev.map((x)=>x.id===item.id ? item : x) : [...prev, item]);
    setModal(null);
  };
  const addDef = (target, label) => setDefs((prev)=>({ ...prev, [target]: [...new Set([...(prev[target]||[]), label])] }));

  if (!loggedIn) {
    return <Login onLogin={(v)=> v===PASSWORD ? setLoggedIn(true) : alert('パスワードが違います')} />;
  }

  return (
    <div className="layout">
      {sidebarOpen ? <div className="backdrop" onClick={()=>setSidebarOpen(false)} /> : null}
      <div className={`sidebar-wrap ${sidebarOpen?'open':''}`}>
        <Sidebar active={active} setActive={setActive} close={()=>setSidebarOpen(false)} pending={pending} />
      </div>
      <main className="main">
        <header className="header">
          <div>
            <div className="tiny muted">千寿 / 住戸・駐車場・契約者を一元管理</div>
            <h2>{{
              dashboard:'ダッシュボード', rooms:'部屋管理', parking:'駐車場管理', people:'契約者一覧', settings:'追加項目設定'
            }[active]}</h2>
          </div>
          <div className="header-tools">
            <div className="search">
              <Search size={16} />
              <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="部屋番号・契約者名・駐車場番号で検索" />
            </div>
            <button className="icon-btn mobile-only" onClick={()=>setSidebarOpen(true)}><Menu size={18} /></button>
          </div>
        </header>
        <div className="content">
          {active==='dashboard' && <Dashboard rooms={rooms} roomContracts={roomContracts} people={people} parkingSpots={parkingSpots} parkingContracts={parkingContracts} />}
          {active==='rooms' && <RoomsView rooms={rooms} roomContracts={roomContracts} parkingContracts={parkingContracts} parkingSpots={parkingSpots} people={people} search={search} openRoom={(v)=>setModal({type:'room',data:v})} openRoomContract={(v)=>setModal({type:'roomContract',data:v})} />}
          {active==='parking' && <ParkingView parkingSpots={parkingSpots} parkingContracts={parkingContracts} people={people} rooms={rooms} search={search} openSpot={(v)=>setModal({type:'spot',data:v})} openContract={(v)=>setModal({type:'parkingContract',data:v})} />}
          {active==='people' && <PeopleView people={people} roomContracts={roomContracts} parkingContracts={parkingContracts} rooms={rooms} parkingSpots={parkingSpots} search={search} openPerson={(v)=>setModal({type:'person',data:v})} />}
          {active==='settings' && <SettingsView defs={defs} addDef={addDef} />}
        </div>
      </main>

      {modal?.type==='person' && <PersonForm item={modal.data} defs={defs} onClose={()=>setModal(null)} onSave={upsert(setPeople)} />}
      {modal?.type==='room' && <RoomForm item={modal.data} onClose={()=>setModal(null)} onSave={upsert(setRooms)} />}
      {modal?.type==='roomContract' && <RoomContractForm item={modal.data} rooms={rooms} people={people} defs={defs} onClose={()=>setModal(null)} onSave={upsert(setRoomContracts)} />}
      {modal?.type==='spot' && <ParkingSpotForm item={modal.data} onClose={()=>setModal(null)} onSave={upsert(setParkingSpots)} />}
      {modal?.type==='parkingContract' && <ParkingContractForm item={modal.data} spots={parkingSpots} people={people} rooms={rooms} defs={defs} onClose={()=>setModal(null)} onSave={upsert(setParkingContracts)} />}
    </div>
  );
}
