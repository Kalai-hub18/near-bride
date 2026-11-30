import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useRouter } from 'expo-router';
import { colors, radius } from '../theme';
import type { Locality, MatchResult } from '../services/types';

/**
 * OpenStreetMap (Leaflet) in a WebView: free, no API key. Needs an internet connection for tiles.
 * Pins sit at the provider's base AREA centre, never a private address, and providers in the same
 * area share one pin.
 */
export function ProviderMap({ matches, localities, center }: { matches: MatchResult[]; localities: Locality[]; center: Locality | null }) {
  const router = useRouter();

  const html = useMemo(() => {
    const groups = new Map<string, { lat: number; lng: number; area: string; items: { id: string; name: string; price: number | null }[] }>();
    for (const m of matches) {
      const loc = localities.find((l) => l.id === m.provider.baseLocalityId);
      if (!loc || !Number.isFinite(loc.coords.lat) || !Number.isFinite(loc.coords.lng)) continue;
      const g = groups.get(loc.id) ?? { lat: loc.coords.lat, lng: loc.coords.lng, area: loc.name, items: [] };
      g.items.push({ id: m.provider.id, name: m.provider.name, price: m.service?.price ?? null });
      groups.set(loc.id, g);
    }
    const me = center && Number.isFinite(center.coords.lat) ? { lat: center.coords.lat, lng: center.coords.lng, name: center.name } : null;
    const data = JSON.stringify({ groups: [...groups.values()], me }).replace(/</g, '\\u003c');
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>html,body,#m{height:100%;margin:0}.nm{display:block;padding:6px 0;color:#741C32;font:600 14px sans-serif;border-bottom:1px solid #eee}</style>
</head><body><div id="m"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var D=${data};
var map=L.map('m',{zoomControl:true});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
var pts=[];
if(D.me){pts.push([D.me.lat,D.me.lng]);L.circleMarker([D.me.lat,D.me.lng],{radius:9,color:'#C6A15B',fillColor:'#C6A15B',fillOpacity:.9}).addTo(map).bindTooltip('You: '+D.me.name);}
D.groups.forEach(function(g){
  pts.push([g.lat,g.lng]);
  var box=document.createElement('div');
  var h=document.createElement('b');h.textContent=g.area+' ('+g.items.length+')';box.appendChild(h);
  g.items.forEach(function(it){
    var a=document.createElement('a');a.className='nm';a.href='#';
    a.textContent=it.name+(it.price!=null?'  ₹'+it.price.toLocaleString('en-IN'):'');
    a.onclick=function(e){e.preventDefault();window.ReactNativeWebView.postMessage(it.id);};
    box.appendChild(a);
  });
  L.marker([g.lat,g.lng]).addTo(map).bindPopup(box);
});
if(pts.length>1){map.fitBounds(pts,{padding:[40,40],maxZoom:14});}
else if(pts.length===1){map.setView(pts[0],13);}
else{map.setView([13.0418,80.2341],11);}
</script></body></html>`;
  }, [matches, localities, center]);

  const mappable = matches.some((m) => {
    const l = localities.find((x) => x.id === m.provider.baseLocalityId);
    return l && Number.isFinite(l.coords.lat);
  });

  return (
    <View style={{ flex: 1, margin: 16, marginTop: 0, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
      {!mappable && (
        <Text style={{ padding: 10, backgroundColor: colors.goldSoft, color: colors.charcoal, fontSize: 12 }}>
          No specialists here have a mappable area. Showing the default map.
        </Text>
      )}
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://localhost' }}
        onMessage={(e) => router.push({ pathname: '/provider/[id]', params: { id: e.nativeEvent.data } })}
        javaScriptEnabled
        style={{ flex: 1 }}
      />
    </View>
  );
}
