import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '../../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select';
import { X } from 'lucide-react';
import { Map, Marker, Overlay } from 'pigeon-maps';

interface AddLocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (location: { name: string; address: string; range: string }) => void;
}

export function AddLocationDialog({ open, onOpenChange, onConfirm }: AddLocationDialogProps) {
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [range, setRange] = useState('300');
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [customName, setCustomName] = useState('');
  const [mapType, setMapType] = useState<'standard' | 'satellite'>('standard');
  const [showTraffic, setShowTraffic] = useState(false);
  const [selectedPos, setSelectedPos] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([39.9042, 116.4074]);
  const [mapZoom, setMapZoom] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ name: string; address: string; lat: number; lng: number }>>([]);

  // 当考勤范围改变时，自动调整地图缩放级别以适应圆圈大小
  useEffect(() => {
    const r = parseInt(range);
    if (!isNaN(r) && r > 0) {
      // 基准：Range=300m 时 Zoom=15 对应 Radius=150px
      // 我们希望保持圆圈视觉半径在 150px 左右，以适应屏幕
      // 公式推导：TargetZoom = 15 + log2(300 / r)
      const targetZoom = 15 + Math.log2(300 / r);
      setMapZoom(targetZoom);
    }
  }, [range]);

  // 计算当前的像素半径
  // 公式：Radius(px) = Range(m) * (2^Zoom / 2^15) / 2
  // 简化：CurrentRadius = Range * 2^(Zoom - 15) / 2
  const currentPixelRadius = selectedPos 
    ? parseInt(range) * Math.pow(2, mapZoom - 15) / 2 
    : 150;
  const currentDiameter = currentPixelRadius * 2;

  // 模拟调用高德逆地理编码接口
  const fetchLocationInfo = async (lat: number, lng: number) => {
    // 实际项目中这里应该是调用后端接口或直接调用高德Web服务API
    // 示例: const res = await fetch(`https://restapi.amap.com/v3/geocode/regeo?key=YOUR_KEY&location=${lng},${lat}&extensions=all&radius=1000&roadlevel=0`);
    
    // 这里使用模拟数据，保证数据的一致性
    return new Promise<{ name: string; address: string }>((resolve) => {
      setTimeout(() => {
        // 基于坐标生成固定的"随机"数，保证相同坐标返回相同地址
        const seed = Math.abs(lat + lng) * 10000;
        const streetNum = Math.floor(seed % 200) + 1;
        const building = String.fromCharCode(65 + Math.floor(seed % 26)); // A-Z
        
        resolve({
          name: `陶李王巷${streetNum}号小区${building}栋`,
          address: `江苏省南京市秦淮区朝天宫街道陶李王巷${streetNum}号 (经度:${lng.toFixed(6)}, 纬度:${lat.toFixed(6)})`
        });
      }, 500); // 模拟网络请求延迟
    });
  };

  const handleMapClick = async ({ latLng }: { latLng: [number, number] }) => {
    setSelectedPos(latLng);
    setIsLoading(true);
    
    try {
      const [lat, lng] = latLng;
      const data = await fetchLocationInfo(lat, lng);
      setLocationName(data.name);
      setLocationAddress(data.address);
    } catch (error) {
      console.error('获取位置信息失败', error);
      setLocationName('未知地点');
      setLocationAddress('无法获取详细地址信息');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setSearchResults([]);

    // 模拟搜索API调用
    // 实际项目中这里应该是调用后端接口或高德地图Place Search API
    setTimeout(() => {
      const results = [];
      const baseLat = mapCenter[0];
      const baseLng = mapCenter[1];
      
      // 模拟生成5个相关结果
      for (let i = 1; i <= 5; i++) {
        results.push({
          name: `${searchQuery}相关地点${i}`,
          address: `江苏省南京市秦淮区${searchQuery}路${i * 100}号`,
          lat: baseLat + (Math.random() - 0.5) * 0.02,
          lng: baseLng + (Math.random() - 0.5) * 0.02
        });
      }
      
      setSearchResults(results);
      setIsSearching(false);
    }, 500);
  };

  const selectSearchResult = (result: { name: string; address: string; lat: number; lng: number }) => {
    const latLng: [number, number] = [result.lat, result.lng];
    setMapCenter(latLng);
    setMapZoom(17); // 选中搜索结果时放大地图
    handleMapClick({ latLng }); // 触发选中逻辑
    setSearchResults([]); // 清空搜索结果
    setSearchQuery(''); // 清空搜索框
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
      setCustomName(locationName);
    } else {
      // 确认添加
      onConfirm?.({
        name: customName,
        address: locationAddress,
        range: range,
      });
      handleClose();
    }
  };

  const handleClose = () => {
    setStep(1);
    setSearchQuery('');
    setSearchResults([]);
    setCustomName('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`p-0 overflow-hidden flex flex-col gap-0 transition-all duration-300 ease-in-out ${
        step === 1 
          ? "w-[calc(100vw-400px)] !max-w-[1150px] min-w-[600px] h-[508px]" 
          : "w-[483px] !max-w-[483px] h-[314px] max-h-[314px]"
      }`}>
        {/* 自定义头部 */}
        <div className="relative border-b border-gray-200 flex-shrink-0">
          <DialogHeader className="p-4">
            <DialogTitle className="text-base font-normal">
              添加考勤地点（{step}/2）
            </DialogTitle>
            <DialogDescription className="sr-only">
              {step === 1 ? '从地图上选择考勤地点' : '设置考勤地点名称'}
            </DialogDescription>
          </DialogHeader>
          <button
            onClick={handleClose}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:pointer-events-none"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        {/* 内容区域 */}
        <div className="p-0 flex-grow">
          {step === 1 ? (
            // 第一步：从地图选
            <div className="flex flex-col h-full">

              {/* 地点信息框 - 仅在选择了地点时显示 */}
              {/* 地点信息已移至地图悬浮层 */}

              {/* 地图区域 */}
              <div className="p-0 flex-grow h-full">
                <div className="relative w-full h-full bg-[#fcf9f2] border-t border-gray-200">
                  {/* 搜索栏 - 悬浮在地图左上角 */}
                  <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                    <div className="relative">
                      <div className="flex items-center gap-[5px] relative z-20">
                        <div className="bg-white p-2 rounded shadow-md flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="输入考勤地点"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-56 h-8 px-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="px-3 h-8 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                          >
                            {isSearching ? '...' : '搜 索'}
                          </button>
                        </div>
                        <div className="bg-white p-2 rounded shadow-md flex items-center">
                          <Select value={range} onValueChange={setRange}>
                            <SelectTrigger className="w-28 h-8 border-none shadow-none focus:ring-0 text-black font-medium">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px]">
                              {[100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, 
                                1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000].map((val) => (
                                <SelectItem key={val} value={val.toString()}>{val}米</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* 搜索结果下拉列表 */}
                      {searchResults.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded shadow-lg border border-gray-200 z-10 max-h-60 overflow-y-auto">
                          {searchResults.map((result, index) => (
                            <div
                              key={index}
                              onClick={() => selectSearchResult(result)}
                              className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-none"
                            >
                              <div className="text-sm font-medium text-gray-900">{result.name}</div>
                              <div className="text-xs text-gray-500 truncate">{result.address}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 地点信息悬浮卡片 */}
                    {(locationName || isLoading) && (
                      <div className="bg-white p-3 rounded shadow-md w-[380px] border border-gray-100 min-h-[76px] flex flex-col justify-center">
                        {isLoading ? (
                          <div className="flex items-center justify-center gap-2 text-gray-500 py-2">
                            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-xs">正在获取详细地址...</span>
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-bold text-gray-900 mb-1">
                              {locationName}
                            </div>
                            <div className="text-xs text-gray-500 leading-relaxed">
                              {locationAddress}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  {/* 模拟地图背景 */}
                  <div className="absolute inset-0 z-0">
                    <Map 
                      center={mapCenter} 
                      zoom={mapZoom}
                      onBoundsChanged={({ center, zoom }) => {
                        setMapCenter(center);
                        setMapZoom(zoom);
                      }}
                      onClick={handleMapClick}
                      provider={(x, y, z) => {
                        if (mapType === 'satellite') {
                          return `https://webst02.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`;
                        }
                        return `https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`;
                      }}
                    >
                      {/* 选定位置的标记和范围 */}
                      {selectedPos && (
                        <Overlay anchor={selectedPos} offset={[currentPixelRadius, currentPixelRadius]} className="pointer-events-none">
                           <div className="relative" style={{width: `${currentDiameter}px`, height: `${currentDiameter}px`}}>
                              {/* 半透明蓝色圆圈 */}
                              <div className="absolute inset-0 rounded-full bg-blue-500/20 border border-blue-500"></div>
                              
                              {/* 中心大头针 */}
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full" style={{marginTop: '2px'}}>
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#3B82F6"/>
                                  <circle cx="12" cy="9" r="2.5" fill="white"/>
                                </svg>
                              </div>

                              {/* 右侧提示标 */}
                              <div className="absolute top-1/2 left-full ml-2 -translate-y-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap z-50">
                                考勤范围
                              </div>
                           </div>
                        </Overlay>
                      )}
                    </Map>
                    
                    {/* 中心点标记 - 仅在未选择时显示，或者直接移除如果是点击交互 */}
                    {/* 移除旧的中心点标记 */}
                  </div>

                  {/* 地图控件 - 右下角 */}
                  <div className="absolute bottom-3 left-3 flex flex-col gap-2">
                    <div className="bg-white rounded shadow-sm border border-gray-200">
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 border-b border-gray-200">
                        <span className="text-gray-600">←</span>
                      </button>
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 border-b border-gray-200">
                        <span className="text-gray-600">↑</span>
                      </button>
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 border-b border-gray-200">
                        <span className="text-gray-600">→</span>
                      </button>
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50">
                        <span className="text-gray-600">↓</span>
                      </button>
                    </div>
                    <button className="w-8 h-8 bg-white rounded shadow-sm border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                      <span className="text-gray-600 text-xs">⊙</span>
                    </button>
                    <div className="bg-white rounded shadow-sm border border-gray-200">
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 border-b border-gray-200 text-lg">
                        +
                      </button>
                      <div className="w-8 h-16 flex items-center justify-center border-b border-gray-200 relative">
                        <div className="absolute top-0 left-1/2 w-px h-full bg-gray-300"></div>
                        <div className="absolute w-4 h-4 bg-white border border-gray-400 rounded-sm" style={{ top: '18px' }}></div>
                      </div>
                      <button className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-lg">
                        -
                      </button>
                    </div>
                  </div>

                  {/* 地图类型切换 - 右上角 */}
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden w-fit">
                      <div 
                        className="p-2 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => setMapType(mapType === 'standard' ? 'satellite' : 'standard')}
                      >
                        <div className="text-xs text-gray-600 text-center mb-1">
                          {mapType === 'standard' ? '卫星' : '标准'}
                        </div>
                        <div className="w-16 h-12 rounded border border-gray-200 relative overflow-hidden">
                          {mapType === 'standard' ? (
                            <div className="w-full h-full bg-slate-700">
                                <div className="absolute top-0 right-0 w-8 h-full bg-slate-600 transform -skew-x-12"></div>
                            </div>
                          ) : (
                            <div className="w-full h-full bg-[#fcf9f2]">
                                <div className="absolute top-0 left-4 w-1 h-full bg-white border-l border-r border-gray-200"></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setShowTraffic(!showTraffic)}
                      className="group flex items-center gap-2 bg-white rounded shadow-sm border border-gray-200 h-8 px-2 transition-all duration-300 w-auto hover:w-[100px] overflow-hidden whitespace-nowrap"
                    >
                      <span className={`w-3 h-3 border border-gray-400 flex items-center justify-center bg-white ${showTraffic ? 'bg-blue-600 border-blue-600' : ''}`}>
                        {showTraffic && <span className="text-white text-[10px] leading-none">✓</span>}
                      </span>
                      <span className="text-xs text-gray-700">路况</span>
                    </button>
                  </div>

                  {/* 高德地图logo */}
                  <div className="absolute bottom-2 left-2 opacity-50">
                    <span className="text-xs text-gray-500">© AutoNavi</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // 第二步：设置地点名称
            <div className="px-8 py-8">
              <div className="flex gap-4">
                <label className="block pt-2 text-sm text-gray-600 flex-shrink-0 min-w-[60px] text-right">
                  地点名称
                </label>
                <div className="flex-1">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="请输入地点名称"
                    className="w-full h-9 px-3 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-gray-400">
                      输入名称方便员工识别打卡地点
                    </p>
                    <p className="text-xs text-gray-400 leading-relaxed break-all">
                      考勤地点: {locationAddress}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="border-t border-gray-200 p-4 flex justify-end gap-2">
          <button
            onClick={step === 1 ? handleClose : () => setStep(1)}
            className="px-4 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 bg-white"
          >
            {step === 1 ? '取 消' : '上一步'}
          </button>
          <button
            onClick={handleNext}
            disabled={(step === 1 && !locationName) || (step === 2 && !customName.trim())}
            className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {step === 1 ? '下一步' : '完 成'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}